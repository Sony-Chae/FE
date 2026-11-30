<script setup lang="ts">
/**
 * P7 직접 충전 · 금액 선택 (나)
 * API
 * - POST /api/charges {amount, purpose: DIRECT} → tossOrderId
 * - 토스 결제창 requestPayment({ orderId: tossOrderId, amount, successUrl, failUrl })
 * - successUrl에서 POST /api/charges/confirm → 잔액 화면(P6)으로
 * 최소 1,000원, 1,000원 단위, 최대 [미정]. 서버가 다시 검증한다.
 */
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomCTA from '@/components/layout/BottomCTA.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import ChargeAmountPicker from '@/components/composite/ChargeAmountPicker.vue'
import { chargeOptions, walletEnough, won } from '@/mocks/data'

const router = useRouter()
const amount = ref(30000)
const balance = walletEnough.balance
const valid = computed(() => amount.value >= 1000)

const charge = () => {
  // TODO: const { tossOrderId } = (await api.post(API.charges.create, { amount, purpose: 'DIRECT' })).data
  //       tossPayments.requestPayment({ orderId: tossOrderId, amount, successUrl: TOSS_RETURN.successUrl, failUrl: TOSS_RETURN.failUrl })
  router.push('/wallet')
}
</script>

<template>
  <PageLayout>
    <template #header><AppHeader title="잔액 충전" back-to="/wallet" /></template>

    <SectionCard title="충전할 금액">
      <ChargeAmountPicker v-model="amount" :options="chargeOptions" />
    </SectionCard>

    <SectionCard>
      <SummaryRow label="현재 잔액" :value="won(balance)" />
      <SummaryRow label="충전 금액" :value="`+${won(amount)}`" emphasis="positive" />
      <SummaryRow label="충전 후 잔액" :value="won(balance + amount)" emphasis="total" />
    </SectionCard>

    <NoticeBanner>쓰지 않은 충전금은 <strong>잔액 내역에서 환불</strong>할 수 있어요</NoticeBanner>

    <template #footer>
      <BottomCTA>
        <BaseButton block :disabled="!valid" @click="charge">{{ won(amount) }} 충전하기</BaseButton>
      </BottomCTA>
    </template>
  </PageLayout>
</template>
