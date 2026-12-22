<script setup lang="ts">
/**
 * 토스 successUrl 페이지 — 캔버스 P3(충전 승인 처리 중) → P4 / P8(확인 중) / P9(충전됨·결제 실패)
 *
 * 토스가 인증을 끝내고 이 주소로 돌려보낸다:
 *   /charges/success?paymentKey=...&orderId={토스 주문번호}&amount=9000[&next-order=1626]
 * **받은 값을 그대로** 서버에 넘겨 승인만 요청한다. 금액을 바꾸면 서버가 거절한다.
 *
 * `next-order` 가 있으면 주문서에서 부족분을 채우러 온 것이다 — 충전이 끝나면 이어서 결제한다.
 * 서버는 이 충전이 무엇 때문인지 모르므로 그 연결은 화면이 들고 있다.
 *
 * 결과별 화면
 * - 충전·결제까지 성공    → 결제 완료
 * - 충전됐지만 결제 실패   → P9 (충전금은 잔액에 남는다)
 * - 결과를 모름(503)     → P8 "확인 중". **실패가 아니다. 다시 결제하면 안 된다**
 * - 승인 거절            → /charges/fail
 *
 * 새로고침해도 같은 paymentKey 면 서버가 첫 결과를 돌려준다(멱등) → 두 번 충전되지 않는다.
 */
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import BottomCTA from '@/components/layout/BottomCTA.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import ProcessSteps, { type ProcessStep } from '@/components/composite/ProcessSteps.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import { confirmCharge } from '@/api/wallet'
import { fetchOrder } from '@/api/orders'
import { startPayment } from '@/api/payments'
import { isPendingResult, toApiError } from '@/api/http'
import { forgetCartItems, takeCartItems } from '@/utils/orderCartItems'
import { won } from '@/utils/format'

type Phase = 'confirming' | 'pending' | 'charged-not-paid'

const route = useRoute()
const router = useRouter()

/** 토스가 붙여 준 값들. 우리가 만들지 않는다 */
const paymentKey = String(route.query.paymentKey ?? '')
const pgOrderId = String(route.query.orderId ?? '')
const amount = Number(route.query.amount ?? 0)
/** 주문서에서 왔으면 그 주문으로 이어진다 */
const nextOrderId = Number(route.query['next-order'] ?? 0) || null

const phase = ref<Phase>('confirming')
const failText = ref('')
const balanceAfter = ref(0)
const orderAmount = ref(0)

const steps = computed<ProcessStep[]>(() => [
  { label: '토스 결제 인증', state: 'done' },
  { label: '충전 승인 · 잔액 적립', state: phase.value === 'confirming' ? 'active' : 'done' },
  ...(nextOrderId ? [{ label: '주문 결제', state: 'pending' } as ProcessStep] : []),
])

/** 충전하는 사이에 주문이 바뀌어 결제가 거절된 경우. 돈은 잔액에 남아 있다 */
const FAIL_TEXT: Record<string, string> = {
  'PAYMENT409-ORDER_NOT_PAYABLE': '충전하는 사이에 주문이 취소되거나 결제 가능 시간이 지났어요.',
  'STOCK409-OUT_OF_STOCK': '충전하는 사이에 상품이 품절됐어요.',
  'COUPON409-ALREADY_USED': '충전하는 사이에 쿠폰이 다른 주문에 쓰였어요.',
  'COUPON409-USAGE_EXPIRED': '충전하는 사이에 쿠폰 사용 기한이 지났어요.',
  'WALLET409-INSUFFICIENT_BALANCE': '충전하는 사이에 결제 금액이 올라 잔액이 모자라요.',
}

const run = async () => {
  if (!paymentKey || !pgOrderId) {
    router.replace({ path: '/charges/fail', query: { message: '결제 정보가 없어요' } })
    return
  }
  // ① 충전 확정
  let charged
  try {
    charged = await confirmCharge(pgOrderId, paymentKey, amount)
    balanceAfter.value = charged.balance
  } catch (e) {
    if (isPendingResult(e)) return void (phase.value = 'pending')
    const err = toApiError(e)
    return void router.replace({ path: '/charges/fail', query: { code: err.code, message: err.message } })
  }

  // ② 직접 충전이면 여기서 끝
  if (!nextOrderId) return void router.replace('/wallet')

  // ③ 주문서에서 왔으면 이어서 결제한다 — 사용자가 "충전하고 결제" 에 동의한 흐름이다
  try {
    orderAmount.value = (await fetchOrder(nextOrderId)).totalAmount
    await startPayment(nextOrderId, 'WALLET', takeCartItems(nextOrderId))
    forgetCartItems(nextOrderId)
    router.replace({ path: '/payments/success', query: { order: nextOrderId, method: 'wallet', charged: amount } })
  } catch (e) {
    if (isPendingResult(e)) {
      return void router.replace({ path: '/payments/success', query: { order: nextOrderId, pending: 1 } })
    }
    const err = toApiError(e)
    failText.value = FAIL_TEXT[err.code] ?? err.message
    phase.value = 'charged-not-paid'
  }
}
onMounted(run)
</script>

<template>
  <PageLayout>
    <!-- P3 충전 승인 처리 중 -->
    <template v-if="phase === 'confirming'">
      <StatusHero panel :title="nextOrderId ? '충전하고 결제하는 중이에요' : '충전하는 중이에요'" icon="clock" tone="brand">
        {{ won(amount) }}을 충전하고 있어요.<template v-if="nextOrderId"> 끝나면 바로 결제해요.</template><br />이 화면을 닫지 말고 잠시만 기다려 주세요.
      </StatusHero>
      <ProcessSteps :steps="steps" />
    </template>

    <!-- P8 충전 확인 중 (응답 지연) -->
    <template v-else-if="phase === 'pending'">
      <StatusHero panel title="결제 결과를 확인하고 있어요" icon="clock" tone="neutral">
        결제사 응답이 늦어지고 있어요.<br />결과가 확정될 때까지 다시 결제하지 마세요.
      </StatusHero>
      <SectionCard>
        <SummaryRow label="충전 요청" :value="won(amount)" />
        <SummaryRow v-if="nextOrderId" label="주문" :value="`${nextOrderId} · ${won(orderAmount)}`" />
        <SummaryRow label="상태" value="확인 중" emphasis="strong" />
      </SectionCard>
      <NoticeBanner>보통 1~2분 안에 끝나요. 이 화면을 닫아도 결과는 잔액 내역과 주문 내역에 반영돼요.</NoticeBanner>
    </template>

    <!-- P9 충전됨 · 결제 실패 -->
    <template v-else>
      <StatusHero panel title="충전은 됐지만 결제는 못 했어요" icon="alert" tone="sale">{{ failText }}</StatusHero>
      <SectionCard>
        <SummaryRow label="충전" :value="`+${won(amount)} 완료`" emphasis="positive" />
        <SummaryRow :label="`주문 ${nextOrderId} 결제`" value="실패" emphasis="discount" />
        <SummaryRow label="현재 잔액" :value="won(balanceAfter)" emphasis="total" />
      </SectionCard>
      <NoticeBanner tone="brand" dot>충전한 {{ won(amount) }}은 잔액에 그대로 있어요. 다시 주문하거나 잔액 내역에서 환불할 수 있어요.</NoticeBanner>
    </template>

    <template v-if="phase !== 'confirming'" #footer>
      <BottomCTA direction="column">
        <BaseButton v-if="phase === 'pending'" block @click="run">결과 다시 확인</BaseButton>
        <BaseButton v-else block to="/cart">다시 주문하기</BaseButton>
        <BaseButton variant="ghost" size="md" block to="/wallet">잔액 내역 보기</BaseButton>
      </BottomCTA>
    </template>
  </PageLayout>
</template>
