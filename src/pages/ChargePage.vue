<script setup lang="ts">
/**
 * P7 직접 충전 · 금액 선택
 *
 * 금액을 고르면 **서버가 거래를 먼저 기록하고**(POST /api/wallet/charges) 주문번호를 만든다.
 * 그 주문번호로 토스 결제창을 띄우고, 승인이 끝나면 /charges/success 가 확정을 요청한다.
 * 서버가 먼저 기록하는 이유 — 승인 응답이 유실돼도 "무엇을 보냈는지" 를 우리가 알아야 복구된다.
 *
 * `?next=order&order=&amount=` 로 들어오면 주문서에서 부족분을 채우러 온 것이다.
 * 서버는 이 충전이 무엇 때문인지 모르므로, 돌아갈 주문은 화면이 들고 다닌다.
 *
 * API: POST /api/wallet/charges · GET /api/wallet
 */
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomCTA from '@/components/layout/BottomCTA.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseText from '@/components/base/BaseText.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import ChargeAmountPicker from '@/components/composite/ChargeAmountPicker.vue'
import { chargeWithToss, fetchWallet } from '@/api/wallet'
import { CHARGE_UNIT, chargeFor } from '@/utils/charge'
import { toApiError } from '@/api/http'
import { won } from '@/utils/format'

/** 자주 쓰는 금액. 서버 값이 아니라 화면 선택지다 */
const chargeOptions = [10000, 30000, 50000]

const route = useRoute()
/** 주문서에서 부족분을 채우러 왔으면 그 주문으로 돌아간다 */
const nextOrderId = route.query.next === 'order' ? Number(route.query.order) : null
const suggested = Number(route.query.amount ?? 0)

/** 충전은 만원 단위다. 주문서에서 온 부족분도 만원 단위로 올려 채운다 (남는 돈은 잔액에) */
const amount = ref(suggested > 0 ? chargeFor(suggested) : 30000)
const balance = ref(0)
const valid = computed(() => amount.value >= CHARGE_UNIT && amount.value % CHARGE_UNIT === 0)
const error = ref('')
const busy = ref(false)

onMounted(async () => {
  try {
    balance.value = (await fetchWallet()).balance
  } catch (e) {
    error.value = toApiError(e).message
  }
})

const charge = async () => {
  busy.value = true
  error.value = ''
  try {
    await chargeWithToss(amount.value, nextOrderId)
  } catch (e) {
    error.value = e instanceof Error && !('response' in e) ? e.message : toApiError(e).message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <PageLayout background="surface">
    <template #header><AppHeader title="잔액 충전" back-fallback="/wallet" /></template>

    <SectionCard title="충전할 금액">
      <ChargeAmountPicker v-model="amount" :options="chargeOptions" />
    </SectionCard>

    <NoticeBanner v-if="nextOrderId" dot>충전이 끝나면 주문서로 돌아가 바로 결제해요.</NoticeBanner>
    <NoticeBanner v-if="error" dot>{{ error }}</NoticeBanner>

    <SectionCard divided>
      <SummaryRow label="현재 잔액" :value="won(balance)" />
      <SummaryRow label="충전 금액" :value="`+${won(amount)}`" emphasis="positive" />
      <SummaryRow label="충전 후 잔액" :value="won(balance + amount)" emphasis="total" />
    </SectionCard>

    <!-- 늘 같은 유의사항은 색 띠로 강조하지 않는다 (띠는 이 충전에만 해당하는 안내·오류에 쓴다) -->
    <SectionCard divided title="충전 전에 확인해 주세요">
      <BaseText as="p" variant="description">
        충전은 10,000원 단위로 할 수 있고, 토스 결제창에서 결제하면 바로 잔액에 더해져요. 쓰지 않은 충전금은 잔액 내역에서 환불할 수 있어요.
      </BaseText>
    </SectionCard>

    <template #footer>
      <BottomCTA>
        <BaseButton :loading="busy" block :disabled="!valid || busy" @click="charge">{{ won(amount) }} 충전하기</BaseButton>
      </BottomCTA>
    </template>
  </PageLayout>
</template>
