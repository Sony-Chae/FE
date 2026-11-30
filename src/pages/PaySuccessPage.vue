<script setup lang="ts">
/**
 * P4 결제 완료 (잔액 결제) · P4-T 결제 완료 (토스 바로 결제) (나)
 * 페이지는 하나, 결제 수단에 따라 "결제 정보" 칸과 왼쪽 버튼만 바뀐다.
 * - 잔액: 충전(있을 때만) / 잔액에서 결제 / 남은 잔액, 버튼 "잔액 내역"
 * - 토스: 결제 수단 / 승인 시각 / 잔액 변동 없음, 버튼 "영수증 보기"(토스 응답의 receipt.url)
 *
 * 주문 상품은 주문 상세와 같은 OrderItemRow로 보여 주고, 상세(배송 상태·취소)는 "주문 상세"로 보낸다.
 * 완료 화면은 결제 순간의 기록이고, 주문 상세는 계속 바뀌는 상태라서 둘을 합치지 않는다.
 *
 * API
 * - 잔액: POST /api/orders/{orderId}/pay 200 또는 POST /api/charges/confirm (충전 후 결제)
 * - 토스: POST /api/payments/toss/confirm 200
 * - 서버 이벤트: PAYMENT_COMPLETED (Outbox → Kafka) → 장바구니 비우기, 순위 집계
 * 쿼리: ?orderId=&method=wallet|toss&charged= (충전이 없었으면 0)
 */
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseIcon from '@/components/base/BaseIcon.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import OrderItemRow from '@/components/composite/OrderItemRow.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import { paidOrder as order, won } from '@/mocks/data'

const route = useRoute()
const orderId = Number(route.query.orderId ?? order.orderId)
const isToss = computed(() => route.query.method === 'toss')
const charged = computed(() => (isToss.value ? 0 : Number(route.query.charged ?? order.chargedAmount ?? 0)))
const paid = order.amounts.totalAmount
// TODO: 토스 confirm 응답의 receipt.url
const receiptUrl = 'https://dashboard.tosspayments.com/receipt'
</script>

<template>
  <PageLayout :padded="false">
    <template #header>
      <section class="success-hero">
        <div class="success-hero__check"><BaseIcon name="check" :size="42" :stroke-width="3" /></div>
        <h1 class="success-hero__title">결제 완료!</h1>
        <p class="success-hero__eta">내일 아침 7시 전에 도착해요</p>
      </section>
    </template>

    <div class="success__body">
      <SectionCard>
        <div class="success__head">
          <h2 class="success__title">주문 상품 {{ order.items.length }}건</h2>
          <span class="success__muted">주문번호 {{ orderId }}</span>
        </div>
        <OrderItemRow v-for="item in order.items" :key="item.productId" :item="item" />
      </SectionCard>

      <SectionCard>
        <h2 class="success__title">결제 정보 · {{ isToss ? '토스로 바로 결제' : '잔액 결제' }}</h2>
        <template v-if="isToss">
          <SummaryRow label="결제 수단" value="토스페이 · 신한카드" />
          <SummaryRow label="승인 시각" value="11.29 15:02" />
          <SummaryRow label="잔액" value="변동 없음" />
        </template>
        <template v-else>
          <SummaryRow v-if="charged" label="충전 (토스)" :value="`+${won(charged)}`" emphasis="positive" />
          <SummaryRow label="잔액에서 결제" :value="`−${won(paid)}`" />
          <SummaryRow label="남은 잔액" :value="won(0)" />
        </template>
        <SummaryRow label="결제 금액" :value="won(paid)" emphasis="total" />
      </SectionCard>

      <NoticeBanner v-if="isToss" tone="brand">주문을 취소하면 결제한 카드로 환불돼요. 카드사에 따라 3~5영업일 걸려요.</NoticeBanner>
      <NoticeBanner v-else-if="charged" tone="brand">충전과 결제가 한 번에 처리됐어요.</NoticeBanner>

      <div class="success__actions">
        <BaseButton v-if="isToss" variant="outline" :href="receiptUrl">영수증 보기</BaseButton>
        <BaseButton v-else variant="outline" to="/wallet">잔액 내역</BaseButton>
        <BaseButton :to="`/orders/${orderId}`">주문 상세</BaseButton>
      </div>
    </div>

    <template #footer><BottomTabBar active="orders" /></template>
  </PageLayout>
</template>

<style scoped>
.success-hero {
  height: 240px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  background: var(--color-bg-brand);
  color: var(--color-text-on-brand);
  text-align: center;
}

.success-hero__check {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--color-highlight);
  color: var(--color-text-primary);
}

.success-hero__title {
  font-family: var(--font-display);
  font-weight: var(--weight-regular);
  font-size: var(--text-display-md);
}

.success-hero__eta {
  font-size: 16px;
  font-weight: var(--weight-bold);
}

.success__body {
  position: relative;
  margin-top: -32px;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: 0 var(--space-page-x) var(--space-6);
}

.success__head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

.success__title {
  font-size: 15px;
  font-weight: var(--weight-heavy);
}

.success__muted {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.success__actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-2);
}
</style>
