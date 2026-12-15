<script setup lang="ts">
/**
 * 08 주문 내역 (하단 탭 "주문내역")
 * 커서 페이징(무한 스크롤). 만료 주문은 기본 제외. 필터: 전체 / 결제 완료 / 취소.
 * API 미정 — 화면은 src/mocks/data.ts 목업으로 그린다.
 */
import { computed, ref } from 'vue'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'
import BaseChip from '@/components/base/BaseChip.vue'
import OrderCard from '@/components/composite/OrderCard.vue'
import { orders } from '@/mocks/data'
import { useNotificationStore } from '@/stores/notifications'
import { useRouter } from 'vue-router'

const router = useRouter()
const notifications = useNotificationStore()

type Filter = 'all' | 'paid' | 'canceled'
const filter = ref<Filter>('all')
const filters: { key: Filter; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'paid', label: '결제 완료' },
  { key: 'canceled', label: '취소' },
]

const visible = computed(() =>
  orders.filter((o) => (filter.value === 'all' ? true : filter.value === 'paid' ? o.status === 'PAID' : o.status === 'CANCELED')),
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
