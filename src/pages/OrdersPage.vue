<script setup lang="ts">
/**
 * 08 주문 내역 (마이 > 쇼핑)
 *
 * 커서 페이징. 서버는 상태별 조회를 주지 않아 받아 온 범위 안에서 거른다.
 * 결제하지 않은 주문서(PENDING)도 서버 목록에 온다. 유효시간이 지난 것(`payable=false`, 주문서 만료)은 화면에서 숨긴다 — 주문이 된 적이 없는 건이다.
 *
 * API: GET /api/users/me/orders?cursor=&size=
 */
import BaseText from '@/components/base/BaseText.vue'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import BaseLoading from '@/components/base/BaseLoading.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'
import BaseTabs from '@/components/base/BaseTabs.vue'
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

type Filter = 'all' | 'canceled'
const filter = ref<Filter>('all')
const filters: { key: Filter; label: string }[] = [
  { key: 'all', label: '주문내역' },
  { key: 'canceled', label: '주문 취소' },
]
const visible = computed(() =>
  rows.value.filter((o) => o.status !== 'EXPIRED' && (filter.value === 'all' || o.status === 'CANCELED')),
)
</script>

<template>
  <PageLayout background="surface">
    <template #header>
      <AppHeader back-to="/my" title="주문 관리" show-notice :notice-count="notifications.unread" @notice-click="router.push('/notifications')" class="orders__header">
        <BaseTabs v-model="filter" :tabs="filters" label="주문 상태" compact />
      </AppHeader>
    </template>

    <div class="orders__list">
      <OrderCard v-for="o in visible" :key="o.orderId" :order="o" :to="`/orders/${o.orderId}`" />
    </div>

    <NoticeBanner v-if="error" dot>{{ error }}</NoticeBanner>
    <BaseLoading v-if="loading" :mode="rows.length ? 'inline' : 'rows'" label="내역을 불러오고 있어요" />
    <BaseButton v-if="hasNext" variant="ghost" size="md" block :loading="loading" @click="loadMore">더 보기</BaseButton>
    <BaseText v-if="!loading && !error && !hasNext && !visible.length" as="p" variant="caption" center class="orders__more">표시할 주문이 없어요</BaseText>

    <template #footer><BottomTabBar /></template>
  </PageLayout>
</template>

<style scoped>
.orders__header {
  padding-bottom: 0;
}

.orders__list {
  display: flex;
  flex-direction: column;
}

.orders__more {
  margin-top: var(--space-1-5);
}
</style>
