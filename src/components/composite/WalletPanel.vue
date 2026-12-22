<script setup lang="ts">
/**
 * 주문서의 "잔액 결제" 영역. 잔액과 결제 금액을 비교해 두 가지 모양 중 하나를 그린다.
 * - 충분(balance ≥ amount): 현재 잔액 / 결제 금액 −N / 결제 후 잔액(초록)
 * - 부족(balance < amount): 현재 잔액 / 결제 금액 / 부족한 금액(빨강) + "N원을 토스로 충전하고 바로 결제돼요. 남는 M원은 잔액에 남아요" 띠
 *
 * 충전은 만원 단위로 올린다 (utils/charge.ts 의 chargeFor) — 부족분 9,000원이면 10,000원을 충전하고 1,000원이 잔액에 남는다.
 * 화면에서의 부족분은 표시용이다. 금액 검증은 서버가 결제 시도 때 다시 한다.
 * PaymentMethodOption 안에 넣을 때는 embedded로 제목·카드 배경을 뺀다 (제목은 결제 수단 라벨이 대신함).
 * 하단 버튼 문구도 같은 기준(shortfall 유무)으로 고른다 → 화면은 shortfall 계산 결과를 v-bind로 받아 쓴다.
 */
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { RouterLink } from 'vue-router'
import SummaryRow from './SummaryRow.vue'
import NoticeBanner from './NoticeBanner.vue'
import { chargeFor } from '@/utils/charge'

const props = withDefaults(
  defineProps<{
    /** 현재 잔액 */
    balance: number
    /** 결제할 금액 (주문 amounts.totalAmount) */
    amount: number
    /** "내역" 링크 목적지 */
    historyTo?: RouteLocationRaw
    /** 결제 수단 카드 안에 넣을 때: 제목줄과 카드 배경을 뺀다 */
    embedded?: boolean
  }>(),
  { historyTo: '/wallet', embedded: false },
)

const shortfall = computed(() => Math.max(0, props.amount - props.balance))
/** 만원 단위로 올린 충전 금액과, 결제하고 잔액에 남는 돈 */
const charge = computed(() => chargeFor(shortfall.value))
const left = computed(() => props.balance + charge.value - props.amount)
const won = (n: number) => `${n.toLocaleString('ko-KR')}원`
</script>

<template>
  <section class="wallet-panel" :class="{ 'wallet-panel--embedded': embedded }" aria-label="잔액 결제">
    <div v-if="!embedded" class="wallet-panel__head">
      <h2 class="wallet-panel__title">잔액 결제</h2>
      <RouterLink :to="historyTo" class="wallet-panel__link">내역</RouterLink>
    </div>
    <div class="wallet-panel__rows">
      <SummaryRow label="현재 잔액" :value="won(balance)" emphasis="strong" />
      <template v-if="shortfall > 0">
        <SummaryRow label="결제 금액" :value="won(amount)" emphasis="strong" />
        <SummaryRow label="부족한 금액" :value="won(shortfall)" emphasis="total" value-tone="sale" />
      </template>
      <template v-else>
        <SummaryRow label="결제 금액" :value="`−${won(amount)}`" emphasis="strong" />
        <SummaryRow label="결제 후 잔액" :value="won(balance - amount)" emphasis="total" value-tone="brand" />
      </template>
    </div>
    <NoticeBanner v-if="shortfall > 0" dot>
      <strong>{{ won(charge) }}을 토스로 충전</strong>하고 바로 결제돼요.
      <template v-if="left > 0"> 남는 {{ won(left) }}은 잔액에 남아요.</template>
    </NoticeBanner>
  </section>
</template>

<style scoped>
.wallet-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-2-5);
  padding: var(--space-3-5) var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
}

.wallet-panel--embedded {
  padding: var(--space-3) 0 0;
  border-top: 1px solid var(--color-border);
  border-radius: 0;
  background: none;
}

.wallet-panel__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.wallet-panel__title {
  font-size: var(--text-lg);
  font-weight: var(--weight-heavy);
}

.wallet-panel__link {
  min-height: 32px;
  display: flex;
  align-items: center;
  font-size: var(--text-sm);
  font-weight: var(--weight-heavy);
  text-decoration: none;
}

.wallet-panel__rows {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  font-size: var(--text-sm);
}

</style>
