<script setup lang="ts">
/**
 * 08 주문 내역 (하단 탭 "주문내역")
 *
 * 커서 페이징. 서버는 상태별 조회를 주지 않아 받아 온 범위 안에서 거른다.
 * 결제하지 않은 주문서(PENDING)도 목록에 남는다 — 유효시간이 지났으면 `payable=false` 다.
 *
 * API: GET /api/users/me/orders?cursor=&size=
 */
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'
import BaseChip from '@/components/base/BaseChip.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import OrderCard from '@/components/composite/OrderCard.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import { fetchMyOrders } from '@/api/orders'
import { toApiError } from '@/api/http'
import type { OrderSummary, OrderSummaryResponse } from '@/types/domain'
import { useNotificationStore } from '@/stores/notifications'

const router = useRouter()
const notifications = useNotificationStore()

const rows = ref<OrderSummary[]>([])
const cursor = ref<string | null>(null)
const hasNext = ref(false)
const loading = ref(false)
const error = ref('')

/** 화면 모델로 맞춘다. 결제 전 주문서는 유효시간이 지났는지를 상태로 보여 준다 */
const toSummary = (o: OrderSummaryResponse): OrderSummary => ({
  orderId: o.orderId,
  status: o.status === 'PENDING' ? (o.payable ? 'PENDING_PAYMENT' : 'EXPIRED') : o.status,
  title: o.itemCount > 1 ? `${o.representativeProductName} 외 ${o.itemCount - 1}건` : o.representativeProductName,
  thumbnail: { name: o.representativeProductName, tone: 'neutral' },
  totalAmount: o.totalAmount,
  createdAt: o.createdAt,
})

const loadMore = async () => {
  if (loading.value) return
  loading.value = true
  try {
    const page = await fetchMyOrders(cursor.value ?? undefined)
    rows.value.push(...page.content.map(toSummary))
    cursor.value = page.nextCursor
    hasNext.value = page.hasNext
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    loading.value = false
  }
}
loadMore()

type Filter = 'all' | 'paid' | 'canceled'
const filter = ref<Filter>('all')
const filters: { key: Filter; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'paid', label: '결제 완료' },
  { key: 'canceled', label: '취소' },
]
const visible = computed(() =>
  rows.value.filter((o) => (filter.value === 'all' ? true : filter.value === 'paid' ? o.status === 'PAID' : o.status === 'CANCELED')),
)
</script>

<template>
  <PageLayout>
    <template #header>
      <AppHeader variant="title" title="주문 내역" show-notice :notice-count="notifications.unread" @notice-click="router.push('/notifications')" class="orders__header">
        <div class="orders__filters">
          <BaseChip v-for="f in filters" :key="f.key" :selected="filter === f.key" @click="filter = f.key">
            {{ f.label }}
          </BaseChip>
        </div>
      </AppHeader>
    </template>

    <OrderCard v-for="o in visible" :key="o.orderId" :order="o" :to="`/orders/${o.orderId}`" />

    <NoticeBanner v-if="error" dot>{{ error }}</NoticeBanner>
    <BaseButton v-if="hasNext" variant="ghost" size="md" block :disabled="loading" @click="loadMore">더 보기</BaseButton>
    <p class="orders__more">아래로 내리면 이전 주문을 더 불러와요</p>

    <template #footer><BottomTabBar /></template>
  </PageLayout>
</template>

<style scoped>
.orders__header {
  padding-bottom: 14px;
}

.orders__filters {
  display: flex;
  gap: 6px;
}

.orders__more {
  margin-top: 6px;
  text-align: center;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
</style>
