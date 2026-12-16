<script setup lang="ts">
/**
 * P11 결제 실패 — 잔액 결제·토스 바로 결제 공통.
 *
 * **돈이 빠져나가지 않은 경우만 여기로 온다.** 결과를 모르는 경우(503)는 실패가 아니라
 * "확인 중" 이고 결제 완료 화면이 맡는다. 여기로 보내면 성공한 결제를 실패로 알리게 된다.
 *
 * 토스는 재고·쿠폰을 승인보다 먼저 잡으므로, 품절이면 카드 승인 자체가 일어나지 않는다.
 *
 * 쿼리: ?order=&method=wallet|toss&code=&message=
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
import NoticeBanner from '@/components/composite/NoticeBanner.vue'

const route = useRoute()
const orderId = Number(route.query.order ?? 0)
const isToss = computed(() => route.query.method === 'toss')
const code = String(route.query.code ?? '')
const message = String(route.query.message ?? '결제를 끝내지 못했어요.')

/** 사유마다 사용자가 할 일이 다르다 — 품절은 상품을 빼야 하고, 만료는 주문서를 다시 만들어야 한다 */
const kind = computed(() => {
  if (code.startsWith('STOCK409')) return 'soldOut'
  if (code === 'PAYMENT409-ORDER_NOT_PAYABLE') return 'expired'
  if (code.startsWith('COUPON')) return 'coupon'
  return 'declined'
})

const TITLE = {
  soldOut: '결제 직전에 품절됐어요',
  expired: '주문서 유효시간이 지났어요',
  coupon: '쿠폰을 쓸 수 없게 됐어요',
  declined: '결제를 끝내지 못했어요',
} as const

const BODY = {
  soldOut: '돈은 빠져나가지 않았어요. 품절 상품을 빼고 다시 주문할 수 있어요.',
  expired: '돈은 빠져나가지 않았어요. 최신 가격으로 주문서를 다시 만들어 주세요.',
  coupon: '돈은 빠져나가지 않았어요. 쿠폰을 다시 고르고 결제해 주세요.',
  declined: '돈은 빠져나가지 않았어요. 잠시 후 다시 시도해 주세요.',
} as const
</script>

<template>
  <PageLayout>
    <template #header><AppHeader title="결제 결과" :back-to="orderId ? `/orders/${orderId}/checkout` : '/cart'" /></template>

    <StatusHero :title="TITLE[kind]" :icon="kind === 'soldOut' ? 'box' : 'alert'" tone="neutral">
      {{ BODY[kind] }}
    </StatusHero>

    <SectionCard>
      <SummaryRow v-if="orderId" label="주문" :value="String(orderId)" />
      <SummaryRow label="결제 수단" :value="isToss ? '토스 · 승인 안 함' : '잔액 · 차감 안 함'" />
      <SummaryRow label="쿠폰" value="사용 안 됨 · 그대로 보유" />
      <SummaryRow label="사유" :value="message" emphasis="strong" />
    </SectionCard>

    <NoticeBanner v-if="isToss" tone="warning" dot>재고·쿠폰을 승인보다 먼저 잡기 때문에, 조건이 안 맞으면 카드 승인 자체를 하지 않아요.</NoticeBanner>

    <template #footer>
      <BottomCTA direction="column">
        <BaseButton block to="/cart">장바구니에서 다시 주문</BaseButton>
        <BaseButton v-if="orderId && kind !== 'expired'" variant="ghost" size="md" block :to="`/orders/${orderId}/checkout`">주문서로 돌아가기</BaseButton>
      </BottomCTA>
    </template>
  </PageLayout>
</template>
