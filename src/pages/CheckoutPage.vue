<script setup lang="ts">
/**
 * 주문서 — 캔버스 O1(조건부 영역 전부) · P1(잔액 부족) · P5(잔액 충분) · O2(쿠폰 시트) · 13(주문서 만료)
 *
 * 주문서는 "주문 유형"으로 화면을 나누지 않고, 응답 데이터가 있느냐로만 영역을 켠다.
 * ① 상품 가격: 할인 상품이면 원가 취소선 + 할인가
 * ② 쿠폰(CouponField): 항상. 적용됨 / 사용 가능 N장 / 사용 가능한 쿠폰 없음
 * ③ 할인 행: 상품 할인이 있으면 상품 할인, 쿠폰이 적용되면 쿠폰 할인
 * ④ 잔액(WalletPanel): 항상. 부족하면 부족분 + 안내 띠 (만원 단위로 충전, 남는 돈은 잔액에)
 * ⑤ 하단 버튼: 잔액 ≥ 결제 금액이면 "N원 결제하기", 아니면 "N원 충전하고 결제하기" (N = 부족분을 만원 단위로 올린 금액. 충전 화면 없이 바로 토스 결제창 → 충전 확정 뒤 이 주문 결제)
 *
 * **금액은 전부 서버 계산값이다.** 쿠폰을 바꾸면 서버가 다시 계산한 주문서로 그린다.
 * 배송지는 서버에 없다 — 고정 문구이고 선택 과정이 없다.
 *
 * API: GET·POST /api/orders/{id}/coupons · GET /api/orders/{id} · POST /api/orders/{id}/payments
 *      GET /api/wallet
 */
import SheetHeader from '@/components/composite/SheetHeader.vue'
import BaseFieldset from '@/components/base/BaseFieldset.vue'
import BaseText from '@/components/base/BaseText.vue'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomCTA from '@/components/layout/BottomCTA.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import OrderItemRow from '@/components/composite/OrderItemRow.vue'
import CouponField from '@/components/composite/CouponField.vue'
import CouponOption from '@/components/composite/CouponOption.vue'
import WalletPanel from '@/components/composite/WalletPanel.vue'
import BottomSheet from '@/components/composite/BottomSheet.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import PaymentMethodOption from '@/components/composite/PaymentMethodOption.vue'
import BaseToast from '@/components/base/BaseToast.vue'
import { useCountdown } from '@/composables/useCountdown'
import { applyOrderCoupons, fetchOrder, fetchOrderCoupons } from '@/api/orders'
import { startPayment } from '@/api/payments'
import { chargeWithToss, fetchWallet } from '@/api/wallet'
import { chargeFor } from '@/utils/charge'
import { isTossConfigured, requestTossPayment, TossWindowError } from '@/api/toss'
import { forgetCartItems, isWalletOnly, takeCartItems } from '@/utils/orderCartItems'
import { isPendingResult, toApiError } from '@/api/http'
import type { OrderCouponResponse, OrderResponse, PayMethod } from '@/types/domain'
import { won } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const orderId = Number(route.params.id)

const order = ref<OrderResponse | null>(null)
const coupons = ref<OrderCouponResponse[]>([])
const balance = ref(0)
const loadError = ref('')
const toast = ref<InstanceType<typeof BaseToast> | null>(null)

const load = async () => {
  try {
    // 쿠폰은 실패해도 주문서를 막지 않는다 — 만료된 주문서는 서버가 쿠폰 조회를 409 로 거절한다.
    // 그걸 같이 묶으면 "만료됐다" 를 알려 줄 화면조차 못 그린다
    const [o, w, c] = await Promise.all([fetchOrder(orderId), fetchWallet(), fetchOrderCoupons(orderId).catch(() => [])])
    order.value = o
    coupons.value = c
    balance.value = w.balance
    if (!o.payable) expiredOpen.value = true
  } catch (e) {
    loadError.value = toApiError(e).message
  }
}
load()

/* ---------- 표시값 (모두 서버 응답 그대로) ---------- */
/** 쿠폰이 상품마다 붙으므로 줄마다 보여 준다 — 합계만 보면 어디서 깎였는지 알 수 없다 */
const items = computed(() =>
  (order.value?.items ?? []).map((i) => ({
    row: {
      productId: i.productId,
      name: i.productName,
      imageUrl: i.imageUrl,
      tone: 'neutral' as const,
      quantity: i.quantity,
      originalPrice: i.originalPrice,
      salePrice: i.unitPrice,
      lineAmount: i.lineAmount,
    },
    couponDiscount: i.discountAmount,
  })),
)

/* ---------- ② 쿠폰 (O2) ---------- */
const applicable = computed(() => coupons.value.filter((c) => c.applicable))
const unavailable = computed(() => coupons.value.filter((c) => !c.applicable))
/** 서버는 상품당 한 장씩 **여러 장**을 허용한다 (카테고리가 다르면 같이 쓸 수 있다) */
const applied = computed(() => coupons.value.filter((c) => c.applied))
/** CouponField 는 한 줄만 보여 준다 — 여러 장이면 장수로 말한다 */
const appliedCoupon = computed(() => {
  if (!applied.value.length) return null
  const sum = applied.value.reduce((n, c) => n + c.expectedDiscountAmount, 0)
  return applied.value.length === 1
    ? { userCouponId: applied.value[0]!.couponHistoryId, name: applied.value[0]!.name, discountAmount: sum }
    : { userCouponId: applied.value[0]!.couponHistoryId, name: `${applied.value.length}장`, discountAmount: sum }
})
const couponOpen = ref(false)
const picked = ref<number[]>([])
watch(applied, (list) => (picked.value = list.map((c) => c.couponHistoryId)), { immediate: true })
const pickedAmount = computed(() =>
  applicable.value.filter((c) => picked.value.includes(c.couponHistoryId)).reduce((n, c) => n + c.expectedDiscountAmount, 0),
)

/** 보낸 목록이 최종 상태다 — 비우면 전부 해제된다. 응답이 다시 계산된 주문서다 */
const applyCoupon = async () => {
  try {
    order.value = await applyOrderCoupons(orderId, picked.value)
    coupons.value = await fetchOrderCoupons(orderId)
    couponOpen.value = false
  } catch (e) {
    toast.value?.show(toApiError(e).message)
  }
}

/* ---------- ④ 결제 수단 ---------- */
const payMethod = ref<PayMethod>('WALLET')
/** AI 장보기 주문은 잔액 결제만 보여 준다 */
const walletOnly = isWalletOnly(orderId)
const total = computed(() => order.value?.totalAmount ?? 0)
const shortfall = computed(() => (payMethod.value === 'WALLET' ? Math.max(0, total.value - balance.value) : 0))
/** 부족분을 만원 단위로 올린 충전 금액. 남는 돈은 잔액에 쌓인다 */
const chargeAmount = computed(() => chargeFor(shortfall.value))
/** 잔액 결제 설명: 모자라면 만원 단위로 충전한다는 것을 알린다 */
const walletDetail = computed(() =>
  balance.value >= total.value ? `잔액 ${won(balance.value)} · 충전해 둔 잔액으로 결제` : `잔액 ${won(balance.value)} · 만원 단위로 충전하고 남은 돈은 잔액에`,
)

/* ---------- 13 주문서 만료 ---------- */
/** 기기 시계를 믿지 않는다 — 서버가 준 "남은 초"로 끝 시각을 잡는다 */
const expiresTarget = computed(() => Date.now() + (order.value?.secondsUntilExpire ?? 0) * 1000)
const { isDone: expired } = useCountdown(expiresTarget)
const expiredOpen = ref(false)
watch(expired, (v) => v && order.value && (expiredOpen.value = true))
const reorder = () => {
  expiredOpen.value = false
  router.replace('/cart')
}

/* ---------- ⑤ 결제 ---------- */
const paying = ref(false)

/** 금액·재고·쿠폰이 바뀌어 거절되면 다시 조회해 보여 주고, 다시 누를지는 사용자가 정한다 */
const onPayFailed = async (e: unknown) => {
  // 결제창을 못 띄웠거나 닫았다: 서버 쪽은 바뀐 게 없으니 알리기만 하고, 다시 누를지는 사용자가 정한다
  if (e instanceof TossWindowError) {
    toast.value?.show(e.message)
    return
  }
  if (isPendingResult(e)) {
    router.replace({ path: '/payments/success', query: { order: orderId, pending: 1 } })
    return
  }
  const err = toApiError(e)
  if (err.code === 'PAYMENT409-ORDER_NOT_PAYABLE') {
    expiredOpen.value = true
    return
  }
  await load()
  toast.value?.show(err.message)
}

/**
 * 토스 바로 결제. **이 호출이 재고를 점유한다** — 승인 전에 잡아 두고, 결제창을 닫아도
 * 바로 풀리지 않는다(서버 대사가 푼다). 그래서 "닫으면 바로 풀려요" 라고 안내하지 않는다.
 *
 * 승인은 결제창에서 돌아온 뒤 /payments/success 가 한다.
 * successUrl 에 우리 주문 id 를 `order` 로 싣는다 — `orderId` 로 쓰면 토스가 자기 주문번호를
 * 같은 이름으로 덧붙여 겹친다.
 */
const payWithToss = async () => {
  if (!isTossConfigured) {
    toast.value?.show('.env.local 에 VITE_TOSS_CLIENT_KEY 를 넣어야 결제창을 띄울 수 있어요')
    return
  }
  const started = await startPayment(orderId, 'TOSS')
  const back = new URL('/payments/success', location.origin)
  back.searchParams.set('order', String(orderId))
  back.searchParams.set('method', 'toss')
  await requestTossPayment({
    amount: started.amount,
    orderId: started.pgOrderId!,
    orderName: started.orderName ?? '주문 결제',
    successUrl: back.toString(),
    failUrl: new URL(`/payments/fail?order=${orderId}&method=toss`, location.origin).toString(),
  })
}

const pay = async () => {
  if (!order.value) return
  paying.value = true
  try {
    if (payMethod.value === 'TOSS') {
      await payWithToss()
      return
    }
    if (shortfall.value > 0) {
      // 충전 화면을 거치지 않고 바로 토스 결제창. 충전이 확정되면 충전 완료 화면이 이 주문을 결제한다 (next-order)
      if (!isTossConfigured) {
        toast.value?.show('.env.local 에 VITE_TOSS_CLIENT_KEY 를 넣어야 결제창을 띄울 수 있어요')
        return
      }
      await chargeWithToss(chargeAmount.value, orderId)
      return
    }
    const paid = await startPayment(orderId, 'WALLET', takeCartItems(orderId))
    forgetCartItems(orderId)
    router.replace({ path: '/payments/success', query: { order: paid.orderId, method: 'wallet' } })
  } catch (e) {
    await onPayFailed(e)
  } finally {
    paying.value = false
  }
}
</script>

<template>
  <PageLayout background="surface">
    <template #header><AppHeader title="주문서" back-fallback="/cart" /></template>

    <NoticeBanner v-if="loadError" dot>{{ loadError }}</NoticeBanner>

    <template v-else-if="order">
    <!-- 다섯 섹션(배송지·주문 상품·쿠폰·결제 수단·결제 금액)은 모두 같은 모양: SectionCard title (+ 위 구분선) -->
    <!-- 배송지는 아직 서버에 없다. 고정으로 보여 주고 고르는 과정을 두지 않는다 -->
    <SectionCard title="배송지">
      <BaseText as="span" variant="strong">서울 마포구 서교동</BaseText>
      <BaseText as="span" variant="positive">내일 아침 7시 전 도착</BaseText>
    </SectionCard>

    <!-- ① 상품 — 쿠폰이 붙은 줄에는 그 상품의 할인을 같이 보여 준다 -->
    <SectionCard divided :title="`주문 상품 ${items.length}개`">
      <OrderItemRow v-for="i in items" :key="i.row.productId" :item="i.row" :coupon-discount="i.couponDiscount" />
    </SectionCard>

    <!-- ② 쿠폰 -->
    <SectionCard divided title="쿠폰">
      <CouponField :applied="appliedCoupon" :available-count="applicable.length" embedded @open="couponOpen = true" />
    </SectionCard>

    <!-- ④ 결제 수단 -->
    <SectionCard divided title="결제 수단">
      <BaseFieldset>
        <legend class="sr-only">결제 수단</legend>
        <PaymentMethodOption
          v-model="payMethod"
          method="WALLET"
          name="payMethod"
          label="잔액 결제"
          :detail="walletDetail"
        >
          <WalletPanel :balance="balance" :amount="order.totalAmount" embedded />
        </PaymentMethodOption>
        <PaymentMethodOption v-if="!walletOnly" v-model="payMethod" method="TOSS" name="payMethod" label="토스로 바로 결제" detail="카드·토스페이 · 잔액은 그대로 둬요" />
      </BaseFieldset>
    </SectionCard>

    <!-- ③ 금액 -->
    <SectionCard divided title="결제 금액">
      <SummaryRow label="상품 금액" :value="won(order.listAmount)" />
      <SummaryRow v-if="order.productDiscountAmount" label="상품 할인" :value="`−${won(order.productDiscountAmount)}`" emphasis="discount" />
      <SummaryRow v-if="order.discountAmount" label="쿠폰 할인" :value="`−${won(order.discountAmount)}`" emphasis="discount" />
      <SummaryRow label="배송비" :value="won(order.shippingAmount)" />
      <SummaryRow label="최종 결제 금액" :value="won(order?.totalAmount ?? 0)" emphasis="total" />
    </SectionCard>
    </template>

    <!-- ⑤ 하단 버튼 -->
    <template #footer>
      <BottomCTA :direction="shortfall > 0 ? 'column' : 'row'">
        <BaseButton :loading="paying" block :disabled="paying || !order" @click="pay">
          {{ payMethod === 'TOSS' ? `${won(order?.totalAmount ?? 0)} 토스로 결제하기` : shortfall > 0 ? `${won(chargeAmount)} 충전하고 결제하기` : `${won(order?.totalAmount ?? 0)} 결제하기` }}
        </BaseButton>
        <!-- 쌓인 버튼 묶음은 같은 크기 (Guide 버튼 크기 규칙). 보조 행동이라 흰 바탕 + 테두리 -->
        <BaseButton v-if="shortfall > 0" variant="outline" block to="/wallet/charge">잔액 먼저 충전하기</BaseButton>
      </BottomCTA>
    </template>

    <!-- O2 쿠폰 선택 시트 -->
    <BottomSheet v-model:open="couponOpen" label="쿠폰 선택">
      <SheetHeader inline>쿠폰 선택<template #description>주문 금액 {{ won(order?.itemsAmount ?? 0) }} 기준</template></SheetHeader>
      <BaseFieldset>
        <legend class="sr-only">사용할 쿠폰</legend>
        <BaseText as="span" variant="group" class="sheet__group">사용 가능 {{ applicable.length }}장</BaseText>
        <CouponOption
          v-for="c in applicable"
          :key="c.couponHistoryId"
          v-model="picked"
          multiple
          name="coupon"
          :coupon-id="c.couponHistoryId"
          :label="c.name"
          :amount="c.expectedDiscountAmount"
          :detail="`${won(c.minOrderAmount)} 이상 · ${c.expiresAt.slice(0, 10)}까지`"
        />
        <template v-if="unavailable.length">
          <BaseText as="span" variant="group" class="sheet__group">이 주문에 사용 불가 {{ unavailable.length }}장</BaseText>
          <CouponOption
            v-for="c in unavailable"
            :key="c.couponHistoryId"
            v-model="picked"
            name="coupon"
            :coupon-id="c.couponHistoryId"
            :label="c.name"
            :amount="c.expectedDiscountAmount"
            :disabled-reason="c.targetAmount < c.minOrderAmount ? `${won(c.minOrderAmount)} 이상부터` : '이 주문에 쓸 수 없어요'"
          />
        </template>
      </BaseFieldset>
      <SummaryRow label="적용 후 결제 금액" :value="won((order?.itemsAmount ?? 0) + (order?.shippingAmount ?? 0) - pickedAmount)" emphasis="strong" />
      <BaseButton block @click="applyCoupon">{{ picked.length ? `${picked.length}장 적용하기` : '쿠폰 없이 진행하기' }}</BaseButton>
    </BottomSheet>

    <!-- 13 주문서 만료 -->
    <BottomSheet v-model:open="expiredOpen" label="주문서 유효시간이 지났어요" :dismissible="false">
      <StatusHero title="주문서 유효시간이 지났어요" icon="clock" tone="neutral" :size="76">
        주문서는 만든 뒤 10분 동안만 결제할 수 있어요.<br />가격이나 쿠폰이 바뀌었을 수 있어서 최신 정보로 다시 만들어 드릴게요.
      </StatusHero>
      <NoticeBanner tone="brand" dot>결제한 금액은 없어요. <strong>장바구니와 쿠폰은 그대로</strong> 남아 있어요.</NoticeBanner>
      <BaseButton block @click="reorder">다시 주문하기</BaseButton>
      <BaseButton variant="ghost" size="md" block to="/cart">장바구니로</BaseButton>
    </BottomSheet>
  </PageLayout>
</template>

<style scoped>
.sheet__group {
  margin-top: var(--space-1);
}
</style>
