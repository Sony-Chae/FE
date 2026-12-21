<script setup lang="ts">
/**
 * 지갑 잔액과 충전 링크를 표시한다. GET /api/wallet의 balance를 사용한다.
 */
import BaseButton from '@/components/base/BaseButton.vue'
import { won } from '@/utils/format'

defineProps<{
  /** 사용 가능한 원화 잔액 */
  balance: number
}>()
</script>

<template>
  <section class="wallet-card" aria-label="채소니 지갑">
    <span class="wallet-card__label">사용 가능한 잔액</span>
    <strong class="wallet-card__balance tabular">{{ won(balance) }}</strong>
    <div class="wallet-card__actions">
      <span class="wallet-card__brand" aria-hidden="true">채소니 Pay</span>
      <BaseButton variant="accent" size="md" to="/wallet/charge">＋ 충전하기</BaseButton>
    </div>
  </section>
</template>

<style scoped>
.wallet-card {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: var(--space-6);
  border-radius: var(--radius-xl);
  color: var(--color-text-on-inverse);
  background: var(--wallet-surface);
  box-shadow: var(--shadow-card);
}

.wallet-card::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: -85% -24% auto auto;
  width: 74%;
  aspect-ratio: 1;
  border-radius: var(--radius-round);
  background: repeating-radial-gradient(circle, transparent 0 8px, var(--wallet-edge) 8px 9px);
}

.wallet-card__actions {
  margin-top: var(--space-7);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.wallet-card__brand {
  font-size: var(--text-xl);
  font-weight: var(--weight-heavy);
  letter-spacing: -0.04em;
}

.wallet-card__label {
  display: block;
  font-size: var(--text-md);
  color: var(--color-text-on-inverse-muted);
}

.wallet-card__balance {
  font-size: var(--text-balance);
  overflow-wrap: anywhere;
  letter-spacing: -0.04em;
  font-weight: var(--weight-black);
}
</style>
