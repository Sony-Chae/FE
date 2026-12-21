<script setup lang="ts">
/**
 * 주문 내역 목록의 한 행 (흰 페이지 위, 행 사이 구분선). 주문 상태(OrderStatus) + 배송 단계(DeliveryStatus)로 뱃지 색·문구가 자동으로 정해진다.
 * 상태 → 뱃지 매핑을 이 컴포넌트 한 곳에서만 관리해서, 화면마다 색이 달라지는 걸 막는다.
 * EXPIRED 주문은 목록에서 기본 제외지만(API), 들어오면 회색 "주문서 만료"로 보인다.
 */
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { RouterLink } from 'vue-router'
import type { DeliveryStatus, OrderStatus, OrderSummary } from '@/types/domain'
import { kstDateTime } from '@/utils/format'
import BaseBadge from '@/components/base/BaseBadge.vue'
import BaseIcon from '@/components/base/BaseIcon.vue'

const props = defineProps<{
  /** 주문 목록의 한 행 */
  order: OrderSummary
  /** 눌렀을 때 이동 (보통 /orders/{orderId}) */
  to: RouteLocationRaw
}>()

type Tone = 'brand-soft' | 'sale-soft' | 'neutral' | 'info-soft'
const STATUS: Record<OrderStatus, { label: string; tone: Tone }> = {
  PENDING_PAYMENT: { label: '결제 대기', tone: 'neutral' },
  PAID: { label: '결제 완료', tone: 'brand-soft' },
  CANCELED: { label: '주문 취소', tone: 'neutral' },
  EXPIRED: { label: '주문서 만료', tone: 'neutral' },
}
const DELIVERY: Record<DeliveryStatus, { label: string; tone: Tone }> = {
  READY: { label: '배송 준비', tone: 'brand-soft' },
  SHIPPING: { label: '배송 중', tone: 'brand-soft' },
  DELIVERED: { label: '배송 완료', tone: 'info-soft' },
}
const badge = computed(() =>
  props.order.status === 'PAID' && props.order.deliveryStatus ? DELIVERY[props.order.deliveryStatus] : STATUS[props.order.status],
)
const won = (n: number) => `${n.toLocaleString('ko-KR')}원`
</script>

<template>
  <RouterLink :to="to" class="order-card">
    <div class="order-card__body">
      <div class="order-card__top">
        <span class="order-card__meta">{{ kstDateTime(order.createdAt) }} · #{{ order.orderId }}</span>
        <BaseBadge :tone="badge.tone" shape="square">{{ badge.label }}</BaseBadge>
      </div>
      <div class="order-card__item">
        <BaseIcon name="box" :size="22" class="order-card__icon" />
        <span class="order-card__title">{{ order.title }}</span>
        <span class="order-card__summary tabular">{{ won(order.totalAmount) }}</span>
      </div>
      <span v-if="order.note" class="order-card__meta">{{ order.note }}</span>
    </div>
  </RouterLink>
</template>

<style scoped>
.order-card {
  display: flex;
  padding: var(--space-4) 0;
  color: inherit;
  text-decoration: none;
}

.order-card + .order-card {
  border-top: 1px solid var(--color-border);
}

.order-card:active {
  background: var(--color-bg-app);
}

.order-card__body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.order-card__top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-2);
}

.order-card__meta {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.order-card__item {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: var(--space-3);
}

.order-card__icon {
  color: var(--color-text-muted);
}

.order-card__title {
  font-size: var(--text-lg);
  overflow-wrap: anywhere;
  font-weight: var(--weight-semibold);
}

.order-card__summary {
  font-size: var(--text-xl);
  font-weight: var(--weight-heavy);
  letter-spacing: -0.03em;
}
</style>
