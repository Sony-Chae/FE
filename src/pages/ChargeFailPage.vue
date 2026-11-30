<script setup lang="ts">
/**
 * P10 충전 실패 (승인 거절) — 토스 failUrl 페이지 (나)
 *
 * 두 가지 경로로 들어온다.
 * - 토스 결제창에서 실패 → /charges/fail?code=...&message=... (토스가 붙여 줌)
 * - POST /api/charges/confirm → 400 TOSS_CONFIRM_FAILED, data.tossCode
 * 어느 쪽이든 충전 기록은 FAILED, 잔액 변동 없음. 주문은 결제 대기(PENDING_PAYMENT) 그대로라 주문서로 돌아갈 수 있다.
 * 토스 에러 코드 → 사용자 문구 매핑은 TOSS_MESSAGE에서만 관리한다.
 */
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomCTA from '@/components/layout/BottomCTA.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import { checkoutOrder, won } from '@/mocks/data'

const route = useRoute()
const code = String(route.query.code ?? 'REJECT_CARD_COMPANY')
const amount = Number(route.query.amount ?? 9000)
const orderId = checkoutOrder.orderId

/** 토스 실패 코드 → 화면 문구 (자주 나오는 것만. 나머지는 토스 message 사용) */
const TOSS_MESSAGE: Record<string, string> = {
  REJECT_CARD_COMPANY: '카드사에서 승인을 거절했어요.',
  EXCEED_MAX_DAILY_PAYMENT_COUNT: '하루 결제 가능 횟수를 넘었어요.',
  EXCEED_MAX_PAYMENT_AMOUNT: '결제 가능 한도를 넘었어요.',
  PAY_PROCESS_CANCELED: '결제를 취소했어요.',
}
const reason = computed(() => TOSS_MESSAGE[code] ?? String(route.query.message ?? '결제가 완료되지 않았어요.'))
</script>

<template>
  <PageLayout>
    <template #header><AppHeader title="결제 결과" :back-to="`/orders/${orderId}/checkout`" /></template>

    <StatusHero title="충전이 완료되지 않았어요" icon="alert" tone="sale">
      {{ reason }}<br />돈은 빠져나가지 않았고, 잔액도 그대로예요.
    </StatusHero>

    <SectionCard>
      <SummaryRow label="충전 요청" :value="won(amount)" />
      <SummaryRow label="실패 사유" :value="code" />
      <SummaryRow label="현재 잔액" :value="won(3000)" />
      <SummaryRow :label="`주문 ${orderId}`" value="결제 대기 유지" emphasis="strong" />
    </SectionCard>

    <template #footer>
      <BottomCTA direction="column">
        <BaseButton block :to="`/orders/${orderId}/checkout`">다른 결제 수단으로 충전</BaseButton>
        <BaseButton variant="ghost" size="md" block :to="`/orders/${orderId}/checkout`">주문서로 돌아가기</BaseButton>
      </BottomCTA>
    </template>
  </PageLayout>
</template>
