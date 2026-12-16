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
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import ChargeAmountPicker from '@/components/composite/ChargeAmountPicker.vue'
import { fetchWallet, startCharge } from '@/api/wallet'
import { isTossConfigured, renderPaymentWidget, requestTossPayment } from '@/api/toss'
import { toApiError } from '@/api/http'
import { won } from '@/utils/format'

/** 자주 쓰는 금액. 서버 값이 아니라 화면 선택지다 */
const chargeOptions = [10000, 30000, 50000]

const route = useRoute()
/** 주문서에서 부족분을 채우러 왔으면 그 주문으로 돌아간다 */
const nextOrderId = route.query.next === 'order' ? Number(route.query.order) : null
const suggested = Number(route.query.amount ?? 0)

const amount = ref(suggested >= 1000 ? Math.ceil(suggested / 1000) * 1000 : 30000)
const balance = ref(0)
const valid = computed(() => amount.value >= 1000)
const error = ref('')
const busy = ref(false)
/** 결제수단 UI 가 떠 있으면 금액을 바꿀 수 없다 — 토스가 띄운 금액과 어긋나면 승인이 거절된다 */
const widgetOpen = ref(false)

onMounted(async () => {
  try {
    balance.value = (await fetchWallet()).balance
  } catch (e) {
    error.value = toApiError(e).message
  }
})

const charge = async () => {
  if (!isTossConfigured) {
    error.value = '.env.local 에 VITE_TOSS_CLIENT_KEY 를 넣어야 결제창을 띄울 수 있어요.'
    return
  }
  busy.value = true
  error.value = ''
  try {
    // ① 서버가 거래를 기록하고 주문번호를 만든다
    const started = await startCharge(amount.value)
    // ② 그 금액·주문번호로 결제창을 준비한다. 금액은 서버 값 그대로다
    widgetOpen.value = true
    const widgets = await renderPaymentWidget(started.amount, '#toss-method', '#toss-agreement')
    // ③ 돌아올 주소에 우리 맥락을 실어 둔다 (토스가 paymentKey·orderId·amount 를 덧붙인다)
    const back = new URL('/charges/success', location.origin)
    if (nextOrderId) back.searchParams.set('next-order', String(nextOrderId))
    await requestTossPayment(widgets, {
      orderId: started.orderId,
      orderName: started.orderName,
      successUrl: back.toString(),
      failUrl: new URL('/charges/fail', location.origin).toString(),
    })
  } catch (e) {
    widgetOpen.value = false
    error.value = e instanceof Error && !('response' in e) ? e.message : toApiError(e).message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <PageLayout>
    <template #header><AppHeader title="잔액 충전" back-fallback="/wallet" /></template>

    <SectionCard title="충전할 금액">
      <ChargeAmountPicker v-model="amount" :options="chargeOptions" />
    </SectionCard>

    <NoticeBanner v-if="nextOrderId" dot>충전이 끝나면 주문서로 돌아가 바로 결제해요.</NoticeBanner>
    <NoticeBanner v-if="error" dot>{{ error }}</NoticeBanner>

    <!-- 토스 결제수단·약관 UI 가 그려지는 자리 -->
    <SectionCard v-show="widgetOpen">
      <div id="toss-method" />
      <div id="toss-agreement" />
    </SectionCard>

    <SectionCard>
      <SummaryRow label="현재 잔액" :value="won(balance)" />
      <SummaryRow label="충전 금액" :value="`+${won(amount)}`" emphasis="positive" />
      <SummaryRow label="충전 후 잔액" :value="won(balance + amount)" emphasis="total" />
    </SectionCard>

    <NoticeBanner>쓰지 않은 충전금은 <strong>잔액 내역에서 환불</strong>할 수 있어요</NoticeBanner>

    <template #footer>
      <BottomCTA>
        <BaseButton block :disabled="!valid || busy" @click="charge">{{ won(amount) }} 충전하기</BaseButton>
      </BottomCTA>
    </template>
  </PageLayout>
</template>
