<script setup lang="ts">
/**
 * P11 결제 실패 · 결제 직전 품절
 * 잔액 결제와 토스 바로 결제 공통. 결제 시점 재고 조건부 차감이 0건이면 들어온다.
 * - 잔액 결제: 롤백되어 잔액·쿠폰이 그대로 남는다
 * - 토스 바로 결제: 재고를 승인보다 먼저 확인하므로 카드 결제가 일어나지 않는다
 * 품절 상품을 보여 주고, 나머지로 다시 주문하게 한다 (자동 재결제 없음).
 * API 미정 — 화면은 src/mocks/data.ts 목업으로 그린다.
 * 쿼리: ?orderId=&method=wallet|toss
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
import { checkoutOrder } from '@/mocks/data'

const route = useRoute()
const orderId = Number(route.query.orderId ?? checkoutOrder.orderId)
const isToss = computed(() => route.query.method === 'toss')
// TODO: 품절 상품은 결제 실패 응답에서 받아 온다 (API 확정 후)
const soldOut = checkoutOrder.items[0]!

const reorder = () => {
  // TODO: 품절 상품을 뺀 항목으로 주문을 다시 만들고 새 주문서로 replace (API 확정 후)
}
</script>

<template>
  <PageLayout>
    <template #header><AppHeader title="결제 결과" :back-to="`/orders/${orderId}/checkout`" /></template>

    <StatusHero title="결제 직전에 품절됐어요" icon="box" tone="neutral">
      돈은 빠져나가지 않았어요.<br />품절 상품을 빼고 다시 주문할 수 있어요.
    </StatusHero>

    <SectionCard>
      <SummaryRow label="품절 상품" :value="soldOut.name" />
      <SummaryRow label="결제 수단" :value="isToss ? '토스페이 · 승인 안 함' : '잔액 · 차감 안 함'" />
      <SummaryRow label="쿠폰" value="사용 안 됨 · 그대로 보유" />
      <SummaryRow label="나머지 상품" value="장바구니에 그대로" emphasis="strong" />
    </SectionCard>

    <NoticeBanner tone="warning" dot>재고 확인이 결제 승인보다 먼저라서, 품절이면 결제를 진행하지 않아요.</NoticeBanner>

    <template #footer>
      <BottomCTA direction="column">
        <BaseButton block @click="reorder">품절 상품 빼고 다시 주문</BaseButton>
        <BaseButton variant="ghost" size="md" block to="/cart">장바구니로</BaseButton>
      </BottomCTA>
    </template>
  </PageLayout>
</template>
