<script setup lang="ts">
/**
 * AI 장보기 하단의 장바구니 요약 한 줄: "6개 · 63,910원 · AI 장바구니 보기 ›". 장바구니를 여는 곳은 여기 하나다 (대화 말풍선마다 버튼을 두지 않는다, 2026-12-21).
 * 누르면 화면이 장바구니 시트를 연다. BottomCTA(column) 안에서 입력창 위에 둔다 (B안: 하단은 요약 + 입력창).
 * 금액은 초안 상품 판매가의 표시용 합이다 (실제 금액은 장바구니·주문서에서 서버가 계산한다).
 */
import { won } from '@/utils/format'

defineProps<{
  /** 담긴 상품 수 */
  count: number
  /** 담긴 상품 판매가 합(원) */
  amount: number
}>()

defineEmits<{
  /** 눌림 → 장바구니 시트 열기 */
  click: []
}>()
</script>

<template>
  <button type="button" class="draft-total" @click="$emit('click')">
    <strong class="draft-total__value tabular">{{ count }}개 · {{ won(amount) }}</strong>
    <span class="draft-total__label">AI 장바구니 보기 ›</span>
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
  background: var(--color-bg-brand-soft);
  text-align: left;
  cursor: pointer;
}

.draft-total:active {
  background: var(--color-border-brand-dashed);
}

.draft-total__label {
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  color: var(--color-text-brand);
}

.draft-total__value {
  font-size: var(--text-md);
  font-weight: var(--weight-heavy);
}
</style>
