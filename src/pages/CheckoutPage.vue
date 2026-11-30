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
 * API
 * - GET /api/orders/{orderId} — 항목 스냅샷·금액·appliedCoupon·expiresAt (나)
 * - 결제 수단: 잔액 결제(WALLET) / 토스 바로 결제(TOSS, 재고 먼저 처리 후 승인)
 * - GET /api/wallet — 잔액 (나)
 * - POST /api/coupons/applicable {items, totalAmount} — 쿠폰 시트 목록 (쿠폰 담당)
 * - PUT /api/orders/{orderId}/coupon {userCouponId | null} — 응답 amounts로 다시 그림 (나)
 * - 배송지 "변경" → /addresses?orderId= → PUT /api/orders/{orderId}/address
 * - 결제: POST /api/orders/{orderId}/pay (Idempotency-Key: 시도마다 새 UUID)
 *   · 200 COMPLETED → 결제 완료
 *   · 409 INSUFFICIENT_BALANCE → data.shortfall로 POST /api/charges {amount, purpose: ORDER, orderId} → 토스 결제창
 *   · 409 ORDER_NOT_PAYABLE (expiresAt 지남) → 만료 시트
 *   · 409 OUT_OF_STOCK / COUPON_NOT_APPLICABLE → 주문을 다시 조회해 바뀐 금액을 보여 주고 재확인 (자동 재결제 금지)
 *
 * 목업: ?state=enough (P5 잔액 충분·쿠폰 미선택) / ?state=none (P1 쿠폰 없음·잔액 부족) / 없으면 O1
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
import { useCountdown } from '@/composables/useCountdown'
import type { OrderDetail, PayMethod } from '@/types/domain'
import { applicableCoupons, checkoutOrder, unavailableCoupons, walletEnough, walletShort, won } from '@/mocks/data'

const route = useRoute()
const router = useRouter()
const orderId = Number(route.params.id)

/* ---------- 목업 상태 ---------- */
const mockState = String(route.query.state ?? 'o1')
const order = ref<OrderDetail>(
  mockState === 'enough'
    ? { ...checkoutOrder, appliedCoupon: null, availableCouponCount: 1, amounts: { ...checkoutOrder.amounts, couponDiscount: 0, totalAmount: 10000 } }
    : mockState === 'none'
      ? { ...checkoutOrder, appliedCoupon: null, availableCouponCount: 0, amounts: { ...checkoutOrder.amounts, couponDiscount: 0, totalAmount: 10000 } }
      : mockState === 'expired'
        ? { ...checkoutOrder, orderId, expiresAt: new Date(Date.now() - 1000).toISOString() }
        : { ...checkoutOrder, orderId },
)
const wallet = ref(mockState === 'enough' ? walletEnough : mockState === 'none' ? { balance: 3000 } : walletShort)

/* ---------- 표시값 (모두 서버 응답 그대로) ---------- */
const first = computed(() => order.value.items[0]!)
const itemsTitle = computed(() =>
  order.value.items.length > 1 ? `${first.value.name} 외 ${order.value.items.length - 1}건` : first.value.name,
)
const itemsQty = computed(() => order.value.items.reduce((s, i) => s + i.quantity, 0))
const a = computed(() => order.value.amounts)
/* ---------- ④ 결제 수단 ---------- */
const payMethod = ref<PayMethod>('WALLET')
const shortfall = computed(() => (payMethod.value === 'WALLET' ? Math.max(0, a.value.totalAmount - wallet.value.balance) : 0))

/* ---------- ② 쿠폰 시트 (O2) ---------- */
const couponOpen = ref(false)
const pickedCoupon = ref<number | null>(order.value.appliedCoupon?.userCouponId ?? null)
const pickedAmount = computed(() => applicableCoupons.find((c) => c.userCouponId === pickedCoupon.value)?.discountAmount ?? 0)
const applyCoupon = () => {
  // TODO: order.value = (await api.put(API.orders.coupon(orderId), { userCouponId: pickedCoupon.value })).data
  //       ↑ 서버가 재계산한 amounts·appliedCoupon을 그대로 쓴다. 아래는 목업 계산
  const c = applicableCoupons.find((x) => x.userCouponId === pickedCoupon.value)
  const base = a.value.originalTotal - a.value.productDiscount + a.value.shippingFee
  order.value = {
    ...order.value,
    appliedCoupon: c ? { userCouponId: c.userCouponId, name: c.name.replace(' 쿠폰', ''), discountAmount: c.discountAmount } : null,
    amounts: { ...a.value, couponDiscount: c?.discountAmount ?? 0, totalAmount: base - (c?.discountAmount ?? 0) },
  }
  couponOpen.value = false
}

/* ---------- 13 주문서 만료 ---------- */
const { isDone: expired } = useCountdown(() => order.value.expiresAt)
const expiredOpen = ref(false)
watch(expired, (v) => v && (expiredOpen.value = true), { immediate: true })
const reorder = () => {
  // TODO: POST /api/orders (새 Idempotency-Key) → 새 orderId로 replace
  expiredOpen.value = false
}

/* ---------- ⑤ 결제 ---------- */
const paying = ref(false)
const pay = async () => {
  paying.value = true
  try {
    if (payMethod.value === 'TOSS') {
      // TODO: const { tossOrderId, amount } = (await api.post(API.orders.tossPrepare(orderId), null, { headers: { 'Idempotency-Key': crypto.randomUUID() } })).data
      //       tossPayments.requestPayment({ orderId: tossOrderId, amount, successUrl: '/payments/toss/success', failUrl })
      //       successUrl에서 POST API.orders.tossConfirm → 서버가 재고·쿠폰 처리(PAYING) 후 토스 승인
      //       재고가 없으면 승인 없이 409 OUT_OF_STOCK → /payments/fail?reason=out-of-stock
      router.push({ path: '/payments/success', query: { orderId, method: 'toss' } })
    } else if (shortfall.value > 0) {
      // TODO: const { tossOrderId } = (await api.post(API.charges.create, { amount: shortfall, purpose: 'ORDER', orderId })).data
      //       tossPayments.requestPayment({ orderId: tossOrderId, amount: shortfall, successUrl, failUrl })
      //       → 토스 결제창(P2) → successUrl(/charges/success)로 돌아옴
      router.push({ path: '/charges/success', query: { paymentKey: 'tgen_mock', orderId: 'CHG-mock', amount: shortfall.value } })
    } else {
      // TODO: await api.post(API.orders.pay(orderId), null, { headers: { 'Idempotency-Key': crypto.randomUUID() } })
      router.push({ path: '/payments/success', query: { orderId, charged: 0 } })
    }
  } finally {
    paying.value = false
  }
}
</script>

<template>
  <PageLayout>
    <template #header><AppHeader title="주문서" back-to="/cart" /></template>

    <SectionCard direction="row">
      <span class="checkout__label">배송지 · {{ order.address.label }}</span>
      <span class="checkout__strong">{{ order.address.line }}</span>
      <span class="checkout__eta">내일 아침 7시 전 도착</span>
      <template #action>
        <RouterLink :to="{ path: '/addresses', query: { orderId } }" class="checkout__change">변경</RouterLink>
      </template>
    </SectionCard>

    <!-- ① 상품 가격 -->
    <SectionCard direction="row">
      <div class="checkout__item">
        <ProductThumb :name="first.name" :tone="first.tone" :size="56" />
        <div class="checkout__item-text">
          <span class="checkout__strong">{{ itemsTitle }}</span>
          <span class="checkout__label">{{ itemsQty }}개</span>
        </div>
      </div>
      <template #action>
        <PriceTag :price="a.originalTotal - a.productDiscount" :original="a.originalTotal" layout="stacked" size="sm" />
      </template>
    </SectionCard>

    <!-- ② 쿠폰 -->
    <CouponField :applied="order.appliedCoupon" :available-count="order.availableCouponCount" @open="couponOpen = true" />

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
          :detail="`잔액 ${won(wallet.balance)} · 부족한 만큼만 토스로 충전`"
        >
          <WalletPanel :balance="wallet.balance" :amount="a.totalAmount" embedded />
        </PaymentMethodOption>
        <PaymentMethodOption v-model="payMethod" method="TOSS" name="payMethod" label="토스로 바로 결제" detail="카드·토스페이 · 잔액은 그대로 둬요" />
      </fieldset>
    </SectionCard>

    <!-- ③ 금액 -->
    <SectionCard>
      <SummaryRow label="상품 금액" :value="won(a.originalTotal)" />
      <SummaryRow v-if="a.productDiscount" label="상품 할인" :value="`−${won(a.productDiscount)}`" emphasis="discount" />
      <SummaryRow v-if="a.couponDiscount" label="쿠폰 할인" :value="`−${won(a.couponDiscount)}`" emphasis="discount" />
      <SummaryRow label="배송비" :value="won(a.shippingFee)" />
      <SummaryRow label="결제 금액" :value="won(a.totalAmount)" emphasis="total" />
    </SectionCard>

    <!-- ⑤ 하단 버튼 -->
    <template #footer>
      <BottomCTA :direction="shortfall > 0 ? 'column' : 'row'">
        <BaseButton block :disabled="paying" @click="pay">
          {{ payMethod === 'TOSS' ? `${won(a.totalAmount)} 토스로 결제하기` : shortfall > 0 ? `${won(shortfall)} 충전하고 결제하기` : `${won(a.totalAmount)} 결제하기` }}
        </BaseButton>
        <BaseButton v-if="shortfall > 0" variant="ghost" size="md" block to="/wallet/charge">잔액 먼저 충전하기</BaseButton>
      </BottomCTA>
    </template>

    <!-- O2 쿠폰 선택 시트 -->
    <BottomSheet v-model:open="couponOpen" label="쿠폰 선택">
      <div class="sheet__head">
        <h2 class="sheet__title">쿠폰 선택</h2>
        <span class="sheet__base">주문 금액 {{ won(a.originalTotal - a.productDiscount) }} 기준</span>
      </div>
      <fieldset class="sheet__list">
        <legend class="sr-only">사용할 쿠폰</legend>
        <span class="sheet__group">사용 가능 {{ applicableCoupons.length }}장</span>
        <CouponOption
          v-for="c in applicableCoupons"
          :key="c.userCouponId"
          v-model="pickedCoupon"
          name="coupon"
          :coupon-id="c.userCouponId"
          :label="c.name"
          :amount="c.discountAmount"
          :detail="`${c.condition} · ${c.expiresLabel}`"
        />
        <CouponOption v-model="pickedCoupon" name="coupon" :coupon-id="null" label="쿠폰 사용 안 함" />
        <template v-if="unavailableCoupons.length">
          <span class="sheet__group">이 주문에 사용 불가 {{ unavailableCoupons.length }}장</span>
          <CouponOption
            v-for="c in unavailableCoupons"
            :key="c.userCouponId"
            v-model="pickedCoupon"
            name="coupon"
            :coupon-id="c.userCouponId"
            :label="c.name"
            :amount="c.discountAmount"
            :disabled-reason="c.reason"
          />
        </template>
      </fieldset>
      <SummaryRow label="적용 후 결제 금액" :value="won(a.originalTotal - a.productDiscount + a.shippingFee - pickedAmount)" emphasis="strong" />
      <BaseButton block @click="applyCoupon">이 쿠폰 적용하기</BaseButton>
    </BottomSheet>

    <!-- 13 주문서 만료 -->
    <BottomSheet v-model:open="expiredOpen" label="주문서 유효시간이 지났어요" :dismissible="false">
      <StatusHero title="주문서 유효시간이 지났어요" icon="clock" tone="neutral" :size="76">
        주문서는 만든 뒤 30분 동안만 결제할 수 있어요.<br />가격이나 쿠폰이 바뀌었을 수 있어서 최신 정보로 다시 만들어 드릴게요.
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
