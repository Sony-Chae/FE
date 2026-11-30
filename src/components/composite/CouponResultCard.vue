<script setup lang="ts">
/**
 * 쿠폰 받기 결과 4가지 상태. API 상태값을 그대로 status로 넘긴다.
 * - PENDING: 202 접수 → GET /coupon-requests/{id} 0.5초 폴링 중
 * - ISSUED: 발급 완료
 * - SOLD_OUT: 409 COUPON_SOLD_OUT
 * - ALREADY_ISSUED: 409 COUPON_ALREADY_ISSUED
 * 문구는 기본값이 있고, amount만 넘기면 ISSUED 제목에 금액이 들어간다.
 */
import { computed } from 'vue'
import type { CouponRequestStatus } from '@/types/domain'
import BaseIcon from '@/components/base/BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    status: CouponRequestStatus
    /** 쿠폰 금액(원) — ISSUED 제목에 사용 */
    amount?: number
    /** 상태 코드 라벨 숨기기 (사용자 화면에서는 보통 숨김) */
    hideCode?: boolean
  }>(),
  { amount: 5000, hideCode: false },
)

const CONTENT = {
  PENDING: { code: 'PENDING · 접수 중', title: '요청이 많아 줄 서는 중이에요', desc: '보통 2~3초 안에 결과가 나와요. 화면을 닫아도 쿠폰함에서 확인할 수 있어요.' },
  ISSUED: { code: 'ISSUED · 발급 완료', title: '', desc: '타임세일이 끝나기 전에 바로 써 주세요.' },
  SOLD_OUT: { code: 'REJECTED · SOLD_OUT · 매진', title: '쿠폰이 모두 소진됐어요', desc: '할인 없이 타임세일가로는 아직 살 수 있어요.' },
  ALREADY_ISSUED: { code: 'REJECTED · ALREADY_ISSUED · 이미 받음', title: '이미 받은 쿠폰이에요', desc: '1인 1장이에요. 쿠폰함에서 확인해 보세요.' },
} as const

const content = computed(() => CONTENT[props.status])
const title = computed(() =>
  props.status === 'ISSUED' ? `${props.amount.toLocaleString('ko-KR')}원 쿠폰을 받았어요` : content.value.title,
)
</script>

<template>
  <article class="coupon-result" :class="`coupon-result--${status.toLowerCase().replace('_', '-')}`" role="status">
    <div class="coupon-result__icon">
      <span v-if="status === 'PENDING'" class="coupon-result__dots" aria-label="처리 중">
        <span /><span /><span />
      </span>
      <BaseIcon v-else-if="status === 'ISSUED'" name="check" :size="26" :stroke-width="3" />
      <BaseIcon v-else-if="status === 'SOLD_OUT'" name="close" :size="24" :stroke-width="3" />
      <BaseIcon v-else name="ticket" :size="26" :stroke-width="2.2" />
    </div>
    <div class="coupon-result__body">
      <span v-if="!hideCode" class="coupon-result__code">{{ content.code }}</span>
      <span class="coupon-result__title">{{ title }}</span>
      <span class="coupon-result__desc">{{ content.desc }}</span>
    </div>
  </article>
</template>

<style scoped>
.coupon-result {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px var(--space-4);
  border: 2px solid var(--color-brand);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
}

.coupon-result__icon {
  flex: 0 0 auto;
  width: 52px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--color-brand);
  color: var(--color-text-on-brand);
}

.coupon-result__dots {
  display: flex;
  gap: var(--space-1);
}

.coupon-result__dots span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentcolor;
  animation: pulse 1s infinite ease-in-out;
}

.coupon-result__dots span:nth-child(2) { animation-delay: 0.15s; }
.coupon-result__dots span:nth-child(3) { animation-delay: 0.3s; }

@keyframes pulse {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .coupon-result__dots span { animation: none; }
}

.coupon-result__body {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.coupon-result__code {
  font-family: var(--font-mono);
  font-size: var(--text-caption);
  font-weight: var(--weight-bold);
  color: var(--color-text-secondary);
}

.coupon-result__title {
  font-size: var(--text-xl);
  font-weight: var(--weight-black);
}

.coupon-result__desc {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.coupon-result--issued {
  background: var(--color-bg-brand-soft);
}

.coupon-result--issued .coupon-result__title {
  color: var(--color-text-brand-strong);
}

.coupon-result--sold-out {
  border-color: var(--color-border-subtle);
}

.coupon-result--sold-out .coupon-result__icon {
  background: var(--color-text-muted);
}

.coupon-result--already-issued {
  border-color: var(--color-highlight-border);
  background: var(--color-bg-warning);
}

.coupon-result--already-issued .coupon-result__icon {
  background: var(--color-highlight);
  color: var(--color-text-primary);
}
</style>
