<script setup lang="ts">
/**
 * C안 미니멀 지갑: 큰 잔액과 민트 충전 버튼. GET /api/wallet의 balance를 표시하고 읽기 전·실패를 금액과 구분한다.
 */
import BaseButton from '@/components/base/BaseButton.vue'
import BaseLoading from '@/components/base/BaseLoading.vue'
import { won } from '@/utils/format'

withDefaults(defineProps<{
  /** 사용 가능한 원화 잔액 */
  balance: number
  /** 잔액 조회 중 */
  loading?: boolean
  /** 잔액을 조회하지 못함. 0원으로 오해하지 않도록 금액을 숨긴다 */
  unavailable?: boolean
}>(), { loading: false, unavailable: false })
</script>

<template>
  <section class="wallet-card" aria-label="채소니 지갑" :aria-busy="loading || undefined">
    <span class="wallet-card__label">사용 가능한 잔액</span>
    <div class="wallet-card__row">
      <BaseLoading v-if="loading" class="wallet-card__loading" label="잔액을 확인하고 있어요" />
      <strong v-else-if="unavailable" class="wallet-card__unavailable" role="status">확인이 필요해요</strong>
      <strong v-else class="wallet-card__balance tabular">{{ won(balance) }}</strong>
      <BaseButton variant="soft-brand" size="md" to="/wallet/charge" class="wallet-card__charge">＋ 충전하기</BaseButton>
    </div>
  </section>
</template>

<style scoped>
.wallet-card {
  padding: var(--space-6) 0 var(--space-8);
  border-bottom: 1px solid var(--color-border-subtle);
}

.wallet-card__label {
  display: block;
  margin-bottom: var(--space-3);
  color: var(--color-text-brand-strong);
  font-size: var(--text-md);
  font-weight: var(--weight-bold);
}

.wallet-card__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-4);
}

.wallet-card__balance {
  flex: 1 1 180px;
  min-width: 0;
  font-size: clamp(var(--text-display-sm), 7vw, var(--text-display-lg));
  font-weight: var(--weight-black);
  line-height: var(--leading-tight);
  letter-spacing: -0.045em;
  color: var(--color-text-forest);
  overflow-wrap: anywhere;
}

.wallet-card__row .wallet-card__charge {
  flex: none;
  border-radius: var(--radius-full);
  color: var(--color-text-forest);
}

.wallet-card__loading { flex: 1 1 180px; }

.wallet-card__unavailable {
  flex: 1 1 180px;
  font-size: var(--text-xl);
  color: var(--color-text-muted);
}
</style>
