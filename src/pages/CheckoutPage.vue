<script setup lang="ts">
/**
 * 주문서 — 캔버스 O1(조건부 영역 전부) · P1(잔액 부족) · P5(잔액 충분) · O2(쿠폰 시트) · 13(주문서 만료)
 *
 * 주문서는 "주문 유형"으로 화면을 나누지 않고, 응답 데이터가 있느냐로만 영역을 켠다.
 * ① 상품 가격: 할인 상품이면 원가 취소선 + 할인가
 * ② 쿠폰(CouponField): 항상. 적용됨 / 사용 가능 N장 / 사용 가능한 쿠폰 없음
 * ③ 할인 행: 상품 할인이 있으면 상품 할인, 쿠폰이 적용되면 쿠폰 할인
 * ④ 잔액(WalletPanel): 항상. 부족하면 부족분 + 안내 띠
 * ⑤ 하단 버튼: 잔액 ≥ 결제 금액이면 "N원 결제하기", 아니면 "N원 충전하고 결제하기"
 *
 * **금액은 전부 서버 계산값이다.** 쿠폰을 바꾸면 서버가 다시 계산한 주문서로 그린다.
 * 배송지는 서버에 없다 — 고정 문구이고 선택 과정이 없다.
 *
 * API: GET·POST /api/orders/{id}/coupons · GET /api/orders/{id} · POST /api/orders/{id}/payments
 *      GET /api/wallet
 */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomCTA from '@/components/layout/BottomCTA.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import ProductThumb from '@/components/composite/ProductThumb.vue'
import PriceTag from '@/components/composite/PriceTag.vue'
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
import { fetchWallet } from '@/api/wallet'
import { isTossConfigured, renderPaymentWidget, requestTossPayment } from '@/api/toss'
import { forgetCartItems, takeCartItems } from '@/utils/orderCartItems'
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
const items = computed(() => order.value?.items ?? [])
const first = computed(() => items.value[0])
const itemsTitle = computed(() =>
  items.value.length > 1 ? `${first.value?.productName} 외 ${items.value.length - 1}건` : (first.value?.productName ?? ''),
)
const itemsQty = computed(() => items.value.reduce((s, i) => s + i.quantity, 0))

/* ---------- ② 쿠폰 (O2) ---------- */
const applicable = computed(() => coupons.value.filter((c) => c.applicable))
const unavailable = computed(() => coupons.value.filter((c) => !c.applicable))
/** 서버는 상품당 한 장을 허용한다. 지금 시트는 한 장만 고르게 돼 있어 첫 장만 보여 준다 */
const appliedCoupon = computed(() => {
  const c = coupons.value.find((x) => x.applied)
  return c ? { userCouponId: c.couponHistoryId, name: c.name, discountAmount: c.expectedDiscountAmount } : null
})
const couponOpen = ref(false)
const picked = ref<number | null>(null)
watch(appliedCoupon, (c) => (picked.value = c?.userCouponId ?? null), { immediate: true })
const pickedAmount = computed(() => applicable.value.find((c) => c.couponHistoryId === picked.value)?.expectedDiscountAmount ?? 0)

/** 보낸 목록이 최종 상태다 — 비우면 전부 해제된다. 응답이 다시 계산된 주문서다 */
const applyCoupon = async () => {
  try {
    order.value = await applyOrderCoupons(orderId, picked.value ? [picked.value] : [])
    coupons.value = await fetchOrderCoupons(orderId)
    couponOpen.value = false
  } catch (e) {
    toast.value?.show(toApiError(e).message)
  }
}

/* ---------- ④ 결제 수단 ---------- */
const payMethod = ref<PayMethod>('WALLET')
const total = computed(() => order.value?.totalAmount ?? 0)
const shortfall = computed(() => (payMethod.value === 'WALLET' ? Math.max(0, total.value - balance.value) : 0))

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
/** 토스 결제수단 UI 가 떠 있는 동안은 금액·쿠폰을 바꿀 수 없다 */
const tossOpen = ref(false)

/** 금액·재고·쿠폰이 바뀌어 거절되면 다시 조회해 보여 주고, 다시 누를지는 사용자가 정한다 */
const onPayFailed = async (e: unknown) => {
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
  tossOpen.value = true
  const widgets = await renderPaymentWidget(started.amount, '#toss-method', '#toss-agreement')
  const back = new URL('/payments/success', location.origin)
  back.searchParams.set('order', String(orderId))
  back.searchParams.set('method', 'toss')
  await requestTossPayment(widgets, {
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
      // 서버는 이 충전이 무엇 때문인지 모른다 — 돌아올 주문을 쿼리로 들고 간다
      router.push({ path: '/wallet/charge', query: { next: 'order', order: orderId, amount: shortfall.value } })
      return
    }
    const paid = await startPayment(orderId, 'WALLET', takeCartItems(orderId))
    forgetCartItems(orderId)
    router.replace({ path: '/payments/success', query: { order: paid.orderId, method: 'wallet' } })
  } catch (e) {
    tossOpen.value = false
    await onPayFailed(e)
  } finally {
    paying.value = false
  }
}
</script>

<template>
  <PageLayout>
    <template #header><AppHeader title="주문서" back-fallback="/cart" /></template>

    <NoticeBanner v-if="loadError" dot>{{ loadError }}</NoticeBanner>

    <template v-else-if="order">
    <!-- 배송지는 아직 서버에 없다. 고정으로 보여 주고 고르는 과정을 두지 않는다 -->
    <SectionCard direction="row">
      <span class="checkout__label">배송지</span>
      <span class="checkout__strong">서울 마포구 서교동</span>
      <span class="checkout__eta">내일 아침 7시 전 도착</span>
    </SectionCard>

    <!-- ① 상품 가격 -->
    <SectionCard direction="row">
      <div class="checkout__item">
        <ProductThumb :name="first?.productName ?? ''" :src="first?.imageUrl ?? undefined" :size="56" />
        <div class="checkout__item-text">
          <span class="checkout__strong">{{ itemsTitle }}</span>
          <span class="checkout__label">{{ itemsQty }}개</span>
        </div>
      </div>
      <template #action>
        <PriceTag :price="order.itemsAmount" :original="order.listAmount" layout="stacked" size="sm" />
      </template>
    </SectionCard>

    <!-- ② 쿠폰 -->
    <CouponField :applied="appliedCoupon" :available-count="applicable.length" @open="couponOpen = true" />

    <!-- ④ 결제 수단 -->
    <SectionCard>
      <h2 class="checkout__section">결제 수단</h2>
      <fieldset class="checkout__methods">
        <legend class="sr-only">결제 수단</legend>
        <PaymentMethodOption
          v-model="payMethod"
          method="WALLET"
          name="payMethod"
          label="잔액 결제"
          :detail="`잔액 ${won(balance)} · 부족한 만큼만 토스로 충전`"
        >
          <WalletPanel :balance="balance" :amount="order.totalAmount" embedded />
        </PaymentMethodOption>
        <PaymentMethodOption v-model="payMethod" method="TOSS" name="payMethod" label="토스로 바로 결제" detail="카드·토스페이 · 잔액은 그대로 둬요" />
      </fieldset>
    </SectionCard>

      <!-- 토스 결제수단·약관 UI 가 그려지는 자리 -->
      <SectionCard v-show="tossOpen">
        <div id="toss-method" />
        <div id="toss-agreement" />
      </SectionCard>

      <!-- ③ 금액 -->
    <SectionCard>
      <SummaryRow label="상품 금액" :value="won(order.listAmount)" />
      <SummaryRow v-if="order.productDiscountAmount" label="상품 할인" :value="`−${won(order.productDiscountAmount)}`" emphasis="discount" />
      <SummaryRow v-if="order.discountAmount" label="쿠폰 할인" :value="`−${won(order.discountAmount)}`" emphasis="discount" />
      <SummaryRow label="배송비" :value="won(order.shippingAmount)" />
      <SummaryRow label="결제 금액" :value="won(order?.totalAmount ?? 0)" emphasis="total" />
    </SectionCard>
    </template>

    <!-- ⑤ 하단 버튼 -->
    <template #footer>
      <BottomCTA :direction="shortfall > 0 ? 'column' : 'row'">
        <BaseButton block :disabled="paying || !order" @click="pay">
          {{ payMethod === 'TOSS' ? `${won(order?.totalAmount ?? 0)} 토스로 결제하기` : shortfall > 0 ? `${won(shortfall)} 충전하고 결제하기` : `${won(order?.totalAmount ?? 0)} 결제하기` }}
        </BaseButton>
        <BaseButton v-if="shortfall > 0" variant="ghost" size="md" block to="/wallet/charge">잔액 먼저 충전하기</BaseButton>
      </BottomCTA>
    </template>

    <!-- O2 쿠폰 선택 시트 -->
    <BottomSheet v-model:open="couponOpen" label="쿠폰 선택">
      <div class="sheet__head">
        <h2 class="sheet__title">쿠폰 선택</h2>
        <span class="sheet__base">주문 금액 {{ won(order?.itemsAmount ?? 0) }} 기준</span>
      </div>
      <fieldset class="sheet__list">
        <legend class="sr-only">사용할 쿠폰</legend>
        <span class="sheet__group">사용 가능 {{ applicable.length }}장</span>
        <CouponOption
          v-for="c in applicable"
          :key="c.couponHistoryId"
          v-model="picked"
          name="coupon"
          :coupon-id="c.couponHistoryId"
          :label="c.name"
          :amount="c.expectedDiscountAmount"
          :detail="`${won(c.minOrderAmount)} 이상 · ${c.expiresAt.slice(0, 10)}까지`"
        />
        <CouponOption v-model="picked" name="coupon" :coupon-id="null" label="쿠폰 사용 안 함" />
        <template v-if="unavailable.length">
          <span class="sheet__group">이 주문에 사용 불가 {{ unavailable.length }}장</span>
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
      </fieldset>
      <SummaryRow label="적용 후 결제 금액" :value="won((order?.itemsAmount ?? 0) + (order?.shippingAmount ?? 0) - pickedAmount)" emphasis="strong" />
      <BaseButton block @click="applyCoupon">이 쿠폰 적용하기</BaseButton>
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
.checkout__label {
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
  color: var(--color-text-muted);
}

.checkout__section {
  font-size: 15px;
  font-weight: var(--weight-heavy);
}

.checkout__methods {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  border: 0;
}

.checkout__strong {
  font-weight: var(--weight-bold);
}

.checkout__eta {
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
  color: var(--color-text-brand);
}

.checkout__change {
  min-height: var(--size-touch);
  display: flex;
  align-items: center;
  font-size: var(--text-sm);
  font-weight: var(--weight-heavy);
  text-decoration: none;
}

.checkout__item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.checkout__item-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sheet__head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

.sheet__title {
  font-size: 19px;
  font-weight: var(--weight-black);
}

.sheet__base {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.sheet__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  border: 0;
}

.sheet__group {
  margin-top: var(--space-1);
  font-size: var(--text-xs);
  font-weight: var(--weight-heavy);
  color: var(--color-text-secondary);
}
</style>
