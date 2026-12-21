<script setup lang="ts">
/**
 * 잔액 거래 내역 한 행: [유형 뱃지] 제목 / 시각 ····· ±금액 / 거래 후 잔액.
 * 적립(충전·환불)은 초록 +, 차감(결제·충전 취소)은 기본색 −.
 *
 * 데이터: 잔액 원장 한 행 (추가만 하는 테이블 그대로).
 * balanceAfter는 그 거래 직후 잔액이라, 위아래 행을 비교하면 원장이 맞는지 눈으로 확인할 수 있다.
 */
import { computed } from 'vue'
import type { LedgerEntry, LedgerType } from '@/types/domain'
import { kstDateTime } from '@/utils/format'
import BaseBadge from '@/components/base/BaseBadge.vue'

const props = defineProps<{
  entry: LedgerEntry
}>()

const TYPE: Record<LedgerType, { label: string; tone: 'brand-soft' | 'neutral' | 'info-soft' }> = {
  CHARGE: { label: '충전', tone: 'brand-soft' },
  PAYMENT: { label: '결제', tone: 'neutral' },
  REFUND: { label: '환불', tone: 'info-soft' },
  CHARGE_CANCEL: { label: '충전 취소', tone: 'neutral' },
}
const type = computed(() => TYPE[props.entry.type])
const plus = computed(() => props.entry.amount > 0)
const won = (n: number) => `${Math.abs(n).toLocaleString('ko-KR')}원`
</script>

<template>
  <div class="ledger-row">
    <div class="ledger-row__left">
      <BaseBadge :tone="type.tone">{{ type.label }}</BaseBadge>
      <span class="ledger-row__title">{{ entry.title }}</span>
      <span class="ledger-row__time">{{ kstDateTime(entry.createdAt) }}</span>
    </div>
    <div class="ledger-row__right tabular">
      <strong class="ledger-row__amount" :class="{ 'ledger-row__amount--plus': plus }">{{ plus ? '+' : '−' }}{{ won(entry.amount) }}</strong>
      <span class="ledger-row__after">잔액 {{ won(entry.balanceAfter) }}</span>
    </div>
  </div>
</template>

<style scoped>
.ledger-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3-5) 0;
}

.ledger-row + .ledger-row {
  border-top: 1px solid var(--color-border);
}

.ledger-row__left {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-1);
  min-width: 0;
}

.ledger-row__title {
  font-weight: var(--weight-bold);
}

.ledger-row__time {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.ledger-row__right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-half);
  white-space: nowrap;
}

.ledger-row__amount {
  font-size: var(--text-lg);
  font-weight: var(--weight-black);
}

.ledger-row__amount--plus {
  color: var(--color-text-brand);
}

.ledger-row__after {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
</style>
