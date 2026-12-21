<script setup lang="ts">
/**
 * AI 장보기 하단의 장바구니 요약 한 줄(검정, 채소니 그라데이션 위에서 잘 보이게): 왼쪽 "AI 장바구니 보기", 오른쪽 라임색 "6개 · 63,910원 ›". 장바구니를 여는 곳은 여기 하나다 (대화 말풍선마다 버튼을 두지 않는다, 2026-12-21).
 * 누르면 화면이 장바구니 시트를 연다. BottomCTA(column) 안에서 입력창 위에 둔다 (B안: 하단은 요약 + 입력창).
 * 금액은 초안 상품 판매가의 표시용 합이다 (실제 금액은 장바구니·주문서에서 서버가 계산한다).
 * 왼쪽 점: 장바구니가 만들어져 있으면(ready) 라임색으로 빛나고, 비었거나 고치는 중이면 회색이다.
 */
import { won } from '@/utils/format'

defineProps<{
  /** 담긴 상품 수 */
  count: number
  /** 담긴 상품 판매가 합(원) */
  amount: number
  /** 장바구니가 만들어져 있음 → 왼쪽 점이 라임색으로 빛난다. false 면 회색 (비었거나 고치는 중) */
  ready?: boolean
}>()

defineEmits<{
  /** 눌림 → 장바구니 시트 열기 */
  click: []
}>()
</script>

<template>
  <button type="button" class="draft-total" @click="$emit('click')">
    <span class="draft-total__label">
      <span class="draft-total__dot" :class="{ 'draft-total__dot--ready': ready }" aria-hidden="true" />
      AI 장바구니 보기
    </span>
    <strong class="draft-total__value tabular">{{ count }}개 · {{ won(amount) }} ›</strong>
  </button>
</template>

<style scoped>
.draft-total {
  flex: 1 1 auto;
  min-width: 0;
  min-height: var(--size-touch);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: 0 var(--space-3);
  border: 0;
  border-radius: var(--radius-md);
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
  text-align: left;
  cursor: pointer;
}

.draft-total:active {
  transform: scale(0.98);
}

.draft-total__label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  color: var(--color-text-on-inverse);
}

.draft-total__value {
  font-size: var(--text-md);
  font-weight: var(--weight-heavy);
  color: var(--color-text-on-inverse-accent);
}

.draft-total__dot {
  flex: 0 0 auto;
  width: 8px;
  height: 8px;
  border-radius: var(--radius-round);
  background: var(--color-indicator-idle);
}

.draft-total__dot--ready {
  background: var(--color-indicator-ready);
  box-shadow: 0 0 var(--space-2) var(--color-indicator-ready);
  animation: draft-total-glow 1.8s var(--ease-out) infinite;
}

@keyframes draft-total-glow {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.55; }
}

@media (prefers-reduced-motion: reduce) {
  .draft-total__dot--ready { animation: none; }
}
</style>
