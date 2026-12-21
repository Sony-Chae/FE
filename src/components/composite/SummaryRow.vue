<script setup lang="ts">
/**
 * "라벨 ····· 값" 한 줄. 결제 금액표, 실패 사유표 등에 쓴다.
 * emphasis:
 * - total: 위에 구분선 + 큰 굵은 값 (결제 금액)
 * - discount: 빨간 값 (쿠폰 할인 −5,000원)
 * - positive: 초록 굵은 값 (재고 돌려놨어요)
 * valueTone: 값 색만 바꾼다. total과 같이 쓰면 "부족한 금액(빨강)", "결제 후 잔액(초록)"
 */
withDefaults(
  defineProps<{
    label: string
    /** 값. 슬롯으로 대신 줄 수 있음 */
    value?: string
    emphasis?: 'default' | 'total' | 'discount' | 'positive' | 'strong'
    /** 값 색 덮어쓰기 */
    valueTone?: 'default' | 'sale' | 'brand'
  }>(),
  { emphasis: 'default', valueTone: 'default' },
)

defineSlots<{ default?(): unknown }>()
</script>

<template>
  <div class="summary-row" :class="[`summary-row--${emphasis}`, `summary-row--value-${valueTone}`]">
    <span class="summary-row__label">{{ label }}</span>
    <span class="summary-row__value tabular"><slot>{{ value }}</slot></span>
  </div>
</template>

<style scoped>
.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--space-3);
  font-size: var(--text-sm);
}

.summary-row__label {
  color: var(--color-text-secondary);
}

.summary-row--total {
  margin-top: var(--space-half);
  padding-top: var(--space-2-5);
  border-top: 1px solid var(--color-border);
}

.summary-row--total .summary-row__label {
  color: var(--color-text-primary);
  font-size: var(--text-lg);
  font-weight: var(--weight-heavy);
}

.summary-row--total .summary-row__value {
  font-size: var(--text-3xl);
  font-weight: var(--weight-black);
}

.summary-row--discount .summary-row__value {
  color: var(--color-text-sale);
  font-weight: var(--weight-bold);
}

.summary-row--positive .summary-row__value {
  color: var(--color-text-brand);
  font-weight: var(--weight-heavy);
}

.summary-row--strong .summary-row__value {
  font-weight: var(--weight-heavy);
}

.summary-row--value-sale .summary-row__value { color: var(--color-text-sale); }
.summary-row--value-brand .summary-row__value { color: var(--color-text-brand); }
</style>
