<script setup lang="ts">
/**
 * P4 결제 완료 (잔액 결제) · P4-T 결제 완료 (토스 바로 결제)
 * 페이지는 하나, 결제 수단에 따라 "결제 정보" 칸과 왼쪽 버튼만 바뀐다.
 *
 * **완료 화면은 결제 순간의 기록**이고 주문 상세는 계속 바뀌는 상태라서 둘을 합치지 않는다.
 *
 * `?pending=1` — 서버도 결과를 모르는 상태(503)로 넘어온 경우다. **실패가 아니다.**
 * "확인 중"으로 보여 주고 주문 상태를 다시 조회한다. 다시 결제하면 안 된다.
 *
 * 맨 아래 [돌아가기]: AI 장보기에서 결제했으면 그 AI 장바구니로 (결제 완료로 보인다), 아니면 홈으로 쇼핑을 이어 간다.
 * 결제 과정은 기록을 바꿔 치우며(replace) 지나와서 브라우저 뒤로가기로는 주문하던 화면에 돌아갈 수 없다.
 *
 * API: GET /api/orders/{id} · GET /api/wallet
 * 쿼리: ?order=&method=wallet|toss&charged=&pending=
 */
import BaseText from '@/components/base/BaseText.vue'
import { computed, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import BaseLoading from '@/components/base/BaseLoading.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import OrderItemRow from '@/components/composite/OrderItemRow.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import { fetchOrder } from '@/api/orders'
import { confirmPayment } from '@/api/payments'
import { fetchWallet } from '@/api/wallet'
import { isPendingResult, toApiError } from '@/api/http'
import type { OrderItem, OrderResponse } from '@/types/domain'
import { won } from '@/utils/format'
import { aiCartDraftOf } from '@/utils/orderCartItems'

const route = useRoute()
const router = useRouter()
const orderId = Number(route.query.order)
const isToss = computed(() => route.query.method === 'toss')
/** 이 주문을 만든 AI 장바구니 (AI 장보기에서 결제했을 때만) */
const aiCartDraftId = aiCartDraftOf(orderId)
/** 부족분을 충전하고 결제했으면 그 금액 */
const charged = computed(() => Number(route.query.charged ?? 0))

/** 첫 조회(토스는 승인까지)가 끝나기 전. 이때 금액을 그리면 0원이 보인다 */
const loading = ref(true)
const order = ref<OrderResponse | null>(null)
const balance = ref<number | null>(null)
const loadError = ref('')
/** 서버도 결과를 모르는 상태. 주문이 PAID 로 바뀌면 풀린다 */
const pending = ref(route.query.pending === '1')

const load = async () => {
  try {
    const [o, w] = await Promise.all([fetchOrder(orderId), fetchWallet()])
    order.value = o
    balance.value = w.balance
    if (o.status === 'PAID') pending.value = false
  } catch (e) {
    loadError.value = toApiError(e).message
  }
}

/**
 * 토스 결제창에서 돌아왔으면 **승인은 아직 안 끝났다** — 여기서 확정을 요청한다.
 * 받은 paymentKey·amount 를 그대로 넘긴다 (프론트가 만들면 위조를 승인하게 된다).
 *
 * 새로고침해도 서버가 같은 결과를 돌려준다 — 이미 PAID 면 200 으로 현재 상태를 준다.
 */
const confirmToss = async () => {
  const paymentKey = String(route.query.paymentKey ?? '')
  const amount = Number(route.query.amount ?? 0)
  if (!paymentKey) return
  try {
    await confirmPayment(orderId, paymentKey, amount)
  } catch (e) {
    if (isPendingResult(e)) {
      pending.value = true
      return
    }
    const err = toApiError(e)
    // 승인이 거절됐다. 돈은 나가지 않았고 서버가 점유한 재고도 푼다
    router.replace({ path: '/payments/fail', query: { order: orderId, method: 'toss', code: err.code, message: err.message } })
  }
}

const start = async () => {
  try {
    if (isToss.value) await confirmToss()
    await load()
  } finally {
    loading.value = false
  }
  if (pending.value) poll()
}
start()

/** 확정될 때까지 몇 번 더 물어본다. 대사가 끝내면 상태가 바뀐다 */
let timer: ReturnType<typeof setInterval> | undefined
const poll = () => {
  let left = 10
  timer = setInterval(async () => {
    if (!pending.value || left-- <= 0) return clearInterval(timer)
    await load()
  }, 3000)
}
onUnmounted(() => clearInterval(timer))

/** OrderItemRow 가 쓰는 모양으로 맞춘다. 사진이 없을 때 썸네일 색은 기본값이다 */
const items = computed<OrderItem[]>(() =>
  (order.value?.items ?? []).map((i) => ({
    productId: i.productId,
    name: i.productName,
    imageUrl: i.imageUrl,
    tone: 'neutral',
    quantity: i.quantity,
    originalPrice: i.originalPrice,
    salePrice: i.unitPrice,
    lineAmount: i.lineAmount,
  })),
)
const paid = computed(() => order.value?.totalAmount ?? 0)

const heroEta = computed(() => {
  if (loading.value) return '잠시만 기다려 주세요'
  if (pending.value) return '잠시만 기다려 주세요. 다시 결제하지 마세요'
  return '내일 아침 7시 전에 도착해요'
})
</script>

<template>
  <PageLayout :padded="false">
    <template #header>
      <StatusHero
        celebrate
        :icon="loading || pending ? 'clock' : 'check'"
        :title="loading || pending ? '결제를 확인하고 있어요' : '결제 완료!'"
      >{{ heroEta }}</StatusHero>
    </template>

    <div class="success__body">
      <SectionCard v-if="loading">
        <BaseLoading label="결제 결과를 확인하고 있어요" />
      </SectionCard>
      <NoticeBanner v-else-if="!order" dot>{{ loadError || '주문을 불러오지 못했어요.' }}</NoticeBanner>

      <template v-else>
        <SectionCard>
          <div class="success__head">
            <BaseText as="h2" variant="section">주문 상품 {{ items.length }}건</BaseText>
            <BaseText as="span" variant="caption">주문번호 {{ orderId }}</BaseText>
          </div>
          <OrderItemRow v-for="item in items" :key="item.productId" :item="item" />
        </SectionCard>

        <SectionCard>
          <BaseText as="h2" variant="section">금액</BaseText>
          <SummaryRow label="상품 금액" :value="won(order.listAmount)" />
          <SummaryRow v-if="order.productDiscountAmount" label="상품 할인" :value="`−${won(order.productDiscountAmount)}`" emphasis="discount" />
          <SummaryRow v-if="order.discountAmount" label="쿠폰 할인" :value="`−${won(order.discountAmount)}`" emphasis="discount" />
          <SummaryRow label="배송비" :value="won(order.shippingAmount)" />
        </SectionCard>

        <SectionCard>
          <BaseText as="h2" variant="section">결제 정보 · {{ isToss ? '토스로 바로 결제' : '잔액 결제' }}</BaseText>
          <template v-if="isToss">
            <SummaryRow label="결제 수단" value="토스 바로 결제" />
            <SummaryRow v-if="order?.paidAt" label="결제 시각" :value="order.paidAt.replace('T', ' ').slice(5, 16)" />
            <SummaryRow label="잔액" value="변동 없음" />
          </template>
          <template v-else>
            <SummaryRow v-if="charged" label="충전 (토스)" :value="`+${won(charged)}`" emphasis="positive" />
            <SummaryRow label="잔액에서 결제" :value="`−${won(paid)}`" />
            <SummaryRow v-if="balance !== null" label="남은 잔액" :value="won(balance)" />
          </template>
          <SummaryRow label="결제 금액" :value="won(paid)" emphasis="total" />
        </SectionCard>

        <NoticeBanner v-if="pending" dot>결과를 확인하는 중이에요. 결제가 됐는지 곧 알려 드릴게요 — 다시 결제하지 마세요.</NoticeBanner>
        <NoticeBanner v-if="isToss" tone="brand">주문을 취소하면 결제한 카드로 환불돼요. 카드사에 따라 3~5영업일 걸려요.</NoticeBanner>
        <NoticeBanner v-else-if="charged" tone="brand">충전과 결제가 한 번에 처리됐어요.</NoticeBanner>

        <div class="success__actions">
          <BaseButton v-if="isToss" variant="outline" to="/orders">주문 내역</BaseButton>
          <BaseButton v-else variant="outline" to="/wallet">잔액 내역</BaseButton>
          <BaseButton :to="`/orders/${orderId}`">주문 상세</BaseButton>
        </div>
        <BaseButton v-if="aiCartDraftId" variant="ghost" block :to="{ path: '/ai-cart', query: { draftId: aiCartDraftId, sheet: 'cart' } }">‹ AI 장바구니로 돌아가기</BaseButton>
        <BaseButton v-else variant="ghost" block to="/">‹ 쇼핑 계속하기</BaseButton>
      </template>
    </div>

    <template #footer><BottomTabBar active="my" /></template>
  </PageLayout>
</template>

<style scoped>
.success__status {
  padding: var(--space-4) 0;
}

.success__body {
  position: relative;
  margin-top: calc(-1 * var(--space-8));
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

.success__actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-2);
}
</style>
