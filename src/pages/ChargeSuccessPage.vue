<script setup lang="ts">
/**
 * 토스 successUrl 페이지 — 캔버스 P3(충전 승인 처리 중) → P4 / P8(확인 중) / P9(충전됨·결제 실패)
 *
 * 토스 결제창(P2)에서 인증이 끝나면 토스가 이 주소로 돌려보낸다:
 *   /charges/success?paymentKey=...&orderId={tossOrderId}&amount=7000
 * 이 페이지는 그 값을 그대로 서버에 넘겨 승인만 요청한다. 금액·orderId를 바꾸면 서버 승인 단계에서 거절된다.
 *
 * API: POST /api/charges/confirm {paymentKey, orderId, amount}
 * - 200 + payment.status=COMPLETED → P4 결제 완료
 * - 200 + payment.status=FAILED   → P9 (충전금은 잔액에 남음, failReason 표시)
 * - 202 CHARGE_PENDING            → P8 (서버가 1분 간격 토스 조회로 확정. 다시 결제하지 말라고 안내)
 * - 400 TOSS_CONFIRM_FAILED       → /charges/fail
 * 새로고침해도 같은 paymentKey면 서버가 첫 결과를 돌려준다(멱등) → 두 번 충전되지 않는다.
 *
 * 목업: ?result=pending | charged-not-paid | (없으면 성공)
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
import type { PayFailReason } from '@/types/domain'
import { checkoutOrder, won } from '@/mocks/data'

type Phase = 'confirming' | 'pending' | 'charged-not-paid'

const route = useRoute()
const router = useRouter()
const amount = Number(route.query.amount ?? 9000)
const orderId = checkoutOrder.orderId
const orderAmount = checkoutOrder.amounts.totalAmount

const phase = ref<Phase>('confirming')
const failReason = ref<PayFailReason>('ORDER_NOT_PAYABLE')
const balanceAfter = ref(0)

const steps = computed<ProcessStep[]>(() => [
  { label: '토스 결제 인증', state: 'done' },
  { label: '충전 승인 · 잔액 적립', state: 'active' },
  { label: '주문 결제', state: 'pending' },
])

const FAIL_TEXT: Record<PayFailReason, string> = {
  ORDER_NOT_PAYABLE: '충전하는 사이에 주문이 취소되거나 결제 가능 시간이 지났어요.',
  OUT_OF_STOCK: '충전하는 사이에 상품이 품절됐어요.',
  COUPON_NOT_APPLICABLE: '충전하는 사이에 쿠폰 기간이 끝나 결제 금액이 바뀌었어요.',
  INSUFFICIENT_BALANCE: '충전하는 사이에 결제 금액이 올라 잔액이 모자라요.',
}

const confirm = async () => {
  phase.value = 'confirming'
  // TODO: const res = await api.post(API.charges.confirm, { paymentKey, orderId: tossOrderId, amount })
  //       res.status === 202 → pending / res.data.payment.status === 'COMPLETED' → 결제 완료 / 'FAILED' → charged-not-paid
  await new Promise((r) => setTimeout(r, 1200))
  const mock = String(route.query.result ?? 'done')
  if (mock === 'pending') phase.value = 'pending'
  else if (mock === 'charged-not-paid') {
    balanceAfter.value = 3000 + amount
    phase.value = 'charged-not-paid'
  } else router.replace({ path: '/payments/success', query: { orderId, charged: amount } })
}
onMounted(confirm)
</script>

<template>
  <PageLayout>
    <!-- P3 충전 승인 처리 중 -->
    <template v-if="phase === 'confirming'">
      <StatusHero title="충전하고 결제하는 중이에요" icon="clock" tone="brand">
        {{ won(amount) }}을 충전한 뒤 바로 {{ won(orderAmount) }}을 결제해요.<br />이 화면을 닫지 말고 잠시만 기다려 주세요.
      </StatusHero>
      <ProcessSteps :steps="steps" />
    </template>

    <!-- P8 충전 확인 중 (응답 지연) -->
    <template v-else-if="phase === 'pending'">
      <StatusHero title="결제 결과를 확인하고 있어요" icon="clock" tone="neutral">
        결제사 응답이 늦어지고 있어요.<br />같은 금액이 두 번 빠지지 않으니 다시 결제하지 마세요.
      </StatusHero>
      <SectionCard>
        <SummaryRow label="충전 요청" :value="won(amount)" />
        <SummaryRow label="주문" :value="`${orderId} · ${won(orderAmount)}`" />
        <SummaryRow label="상태" value="확인 중" emphasis="strong" />
      </SectionCard>
      <NoticeBanner>보통 1~2분 안에 끝나요. 이 화면을 닫아도 결과는 잔액 내역과 주문 내역에 반영돼요.</NoticeBanner>
    </template>

    <!-- P9 충전됨 · 결제 실패 -->
    <template v-else>
      <StatusHero title="충전은 됐지만 결제는 못 했어요" icon="alert" tone="sale">{{ FAIL_TEXT[failReason] }}</StatusHero>
      <SectionCard>
        <SummaryRow label="충전" :value="`+${won(amount)} 완료`" emphasis="positive" />
        <SummaryRow :label="`주문 ${orderId} 결제`" value="실패" emphasis="discount" />
        <SummaryRow label="현재 잔액" :value="won(balanceAfter)" emphasis="total" />
      </SectionCard>
      <NoticeBanner tone="brand" dot>충전한 {{ won(amount) }}은 잔액에 그대로 있어요. 다시 주문하거나 잔액 내역에서 환불할 수 있어요.</NoticeBanner>
    </template>

    <template v-if="phase !== 'confirming'" #footer>
      <BottomCTA direction="column">
        <BaseButton v-if="phase === 'pending'" block @click="confirm">결과 다시 확인</BaseButton>
        <BaseButton v-else block to="/cart">다시 주문하기</BaseButton>
        <BaseButton variant="ghost" size="md" block to="/wallet">잔액 내역 보기</BaseButton>
      </BottomCTA>
    </template>
  </PageLayout>
</template>
