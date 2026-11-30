<script setup lang="ts">
/**
 * 쿠폰함의 티켓형 쿠폰. 왼쪽 색 띠 + 금액/조건 + 점선 + 오른쪽 행동.
 * status가 AVAILABLE이면 "쓰러 가기" 버튼, USED/EXPIRED면 기울어진 도장을 보여 준다.
 * 상품 상세에서 "쿠폰 받기" 하는 띠는 CouponOffer를 쓴다.
 */
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import type { Coupon } from '@/types/domain'
import BaseButton from '@/components/base/BaseButton.vue'

const props = defineProps<{
  coupon: Coupon
  /** "쓰러 가기" 목적지 */
  to?: RouteLocationRaw
}>()

const inactive = computed(() => props.coupon.status !== 'AVAILABLE')
const stamp = computed(() => (props.coupon.status === 'USED' ? '사용 완료' : '만료'))
</script>

<template>
  <article
    class="coupon-card"
    :class="[`coupon-card--${coupon.tone}`, { 'coupon-card--inactive': inactive }]"
  >
    <div class="coupon-card__stripe" aria-hidden="true" />
    <div class="coupon-card__body">
      <span class="coupon-card__amount tabular">{{ coupon.amount.toLocaleString('ko-KR') }}원</span>
      <span class="coupon-card__title">{{ coupon.title }}</span>
      <span class="coupon-card__condition">{{ coupon.condition }}</span>
      <span class="coupon-card__expires">{{ coupon.expiresLabel }}</span>
    </div>
    <div class="coupon-card__divider" aria-hidden="true" />
    <div class="coupon-card__side">
      <span v-if="inactive" class="coupon-card__stamp">{{ stamp }}</span>
      <BaseButton
        v-else
        size="sm"
        :to="to"
        :variant="coupon.tone === 'info' ? 'info' : 'primary'"
      >
        쓰러 가기
      </BaseButton>
    </div>
  </article>
</template>

<style scoped>
.coupon-card {
  --coupon-accent: var(--color-brand);

  display: flex;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
}

.coupon-card--info {
  --coupon-accent: var(--color-info);
}

.coupon-card--inactive {
  --coupon-accent: var(--color-text-muted);

  opacity: 0.75;
}

.coupon-card__stripe {
  width: 10px;
  background: var(--coupon-accent);
}

.coupon-card__body {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 14px 14px 14px var(--space-4);
}

.coupon-card__amount {
  font-size: var(--text-4xl);
  font-weight: var(--weight-black);
  color: var(--coupon-accent);
}

.coupon-card__title {
  font-weight: var(--weight-heavy);
}

.coupon-card__condition {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.coupon-card__expires {
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
  color: var(--color-text-danger);
}

.coupon-card--inactive .coupon-card__expires {
  color: var(--color-text-muted);
}

.coupon-card__divider {
  margin: var(--space-3) 0;
  border-left: 2px dashed var(--color-border-dashed);
}

.coupon-card__side {
  flex: 0 0 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.coupon-card__stamp {
  padding: var(--space-1) var(--space-2);
  border: 2px solid var(--color-border-strong);
  border-radius: var(--space-2);
  color: var(--color-text-muted);
  font-size: var(--text-xs);
  font-weight: var(--weight-heavy);
  transform: rotate(-8deg);
}
</style>
