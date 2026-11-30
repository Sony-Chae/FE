<script setup lang="ts">
/**
 * D1 상품 상세 (상품 담당 데이터 · 프론트는 나)
 * 동시 조회수(ViewerBadge)는 팀 합의 전이라 이 화면에서 뺐다. 컴포넌트는 Storybook에 남아 있다.
 * API
 * - GET /api/products/{productId} — 상품 정보 (상품)
 * - GET /api/stocks?productIds={id} — 남은 수량 (나). 10개 이하일 때만 숫자 표시 [내가 결정]
 * - (쿠폰) 이 상품에 받을 수 있는 쿠폰 → POST /api/coupons/{promoId}/claim (경로는 쿠폰 담당 명세 따름)
 * - 장바구니 담기 → POST /api/cart/items {productId, quantity} → 응답 cartCount
 * - 바로 구매 → POST /api/orders {items} (Idempotency-Key) → 주문서
 * - 품절이면 버튼 → POST /api/stocks/{productId}/restock-alerts
 */
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomCTA from '@/components/layout/BottomCTA.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseBadge from '@/components/base/BaseBadge.vue'
import BaseIcon from '@/components/base/BaseIcon.vue'
import ProductThumb from '@/components/composite/ProductThumb.vue'
import PriceTag from '@/components/composite/PriceTag.vue'
import CouponReceiveCard from '@/components/composite/CouponReceiveCard.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import { cartSummary, couponPromos, productDetail as product } from '@/mocks/data'
import type { CouponClaimStatus } from '@/types/domain'

const router = useRouter()
const stock = ref({ available: 42, soldOut: false })
const cartCount = ref(cartSummary.count)

/* ---------- 쿠폰 받기 (옵션: 받을 쿠폰이 있을 때만) ---------- */
const promo = couponPromos[0]
const claimStatus = ref<CouponClaimStatus>('available')
const claim = async () => {
  claimStatus.value = 'claiming'
  // TODO: await api.post(API.coupons.claim(promo.id)) → 200 claimed / 409 ALREADY_CLAIMED → already / 409 SOLD_OUT → soldOut
  claimStatus.value = 'claimed'
}

const addToCart = () => {
  // TODO: cartCount.value = (await api.post(API.cart.items, { productId: product.id, quantity: 1 })).data.cartCount
  cartCount.value += 1
}
const buyNow = () => {
  // TODO: const { orderId } = (await api.post(API.orders.root, { items: [{ productId, quantity: 1 }] }, { headers: { 'Idempotency-Key': crypto.randomUUID() } })).data
  router.push('/orders/48213/checkout')
}
const requestRestock = () => {
  // TODO: await api.post(API.stocks.restockAlerts(product.id))
}
</script>

<template>
  <PageLayout :padded="false">
    <template #header>
      <AppHeader title="" show-cart :cart-count="cartCount" @cart-click="router.push('/cart')" />
    </template>

    <div class="detail__hero">
      <ProductThumb :name="product.name" :tone="product.tone" :src="product.imageUrl" :size="200" />
    </div>

    <div class="detail__body">
      <section class="detail__head">
        <RouterLink to="/" class="detail__rank"><BaseBadge tone="brand-soft">최근 3일 판매 1위</BaseBadge></RouterLink>
        <h1 class="detail__name">{{ product.name }}</h1>
        <PriceTag :price="product.salePrice" :rate="product.discountRate" :original="product.originalPrice" size="lg" />
      </section>

      <CouponReceiveCard v-if="promo" :promo="promo" :status="claimStatus" @claim="claim" />

      <SectionCard>
        <SummaryRow label="배송" :value="product.deliveryLabel" />
        <SummaryRow label="재고" :value="stock.soldOut ? '품절' : stock.available <= 10 ? `${stock.available}개 남음` : '넉넉해요'" />
        <SummaryRow label="원산지" :value="product.origin" />
      </SectionCard>

      <SectionCard>
        <p class="detail__desc">{{ product.description }}</p>
      </SectionCard>
    </div>

    <template #footer>
      <BottomCTA>
        <template v-if="!stock.soldOut">
          <BaseButton variant="outline-brand" block @click="addToCart">장바구니 담기</BaseButton>
          <BaseButton block @click="buyNow">바로 구매</BaseButton>
        </template>
        <BaseButton v-else variant="outline" block @click="requestRestock">
          <template #icon><BaseIcon name="bell" :size="18" /></template>
          재입고 알림 받기
        </BaseButton>
      </BottomCTA>
    </template>
  </PageLayout>
</template>

<style scoped>
.detail__hero {
  position: relative;
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--tint-red);
}

.detail__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
}

.detail__head {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.detail__rank {
  align-self: flex-start;
  text-decoration: none;
}

.detail__name {
  font-size: 20px;
  font-weight: var(--weight-black);
}

.detail__desc {
  font-size: var(--text-sm);
  line-height: 1.6;
  color: var(--color-text-secondary);
}

</style>
