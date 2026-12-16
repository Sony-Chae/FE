<script setup lang="ts">
/**
 * D1 상품 상세
 * 남은 수량은 10개 이하일 때만 숫자로 보여 준다.
 * 쿠폰 카드는 이 상품의 대분류에 쓸 수 있는 발급 중 쿠폰이 있을 때만 나온다.
 * API
 * - (상품) GET /api/products/{productId}
 * - (쿠폰) GET /api/coupons/today, POST /api/users/me/coupons
 * - (장바구니) POST /api/cart/items
 * - (알림) GET·POST·DELETE /api/products/{productId}/restock-subscriptions — 품절일 때만
 * 바로 구매는 아직 목업이다. 이 상품의 재입고 알림이 오면 화면을 새로 불러온다.
 * 동시 조회수(ViewerBadge)는 팀 합의 전이라 이 화면에서 뺐다.
 */
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { claimCoupon, fetchTodayCoupons, type ClaimableCoupon } from '@/api/coupons'
import { toApiError } from '@/api/http'
import { fetchRestockSubscribed, subscribeRestock, unsubscribeRestock } from '@/api/notifications'
import { fetchProduct, toProductSummary } from '@/api/products'
import { useAuthStore } from '@/stores/auth'
import { createOrder } from '@/api/orders'
import { useLoginPromptStore } from '@/stores/loginPrompt'
import type { ProductDetailResponse } from '@/types/domain'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomCTA from '@/components/layout/BottomCTA.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseToast from '@/components/base/BaseToast.vue'
import ProductThumb from '@/components/composite/ProductThumb.vue'
import PriceTag from '@/components/composite/PriceTag.vue'
import CouponReceiveCard from '@/components/composite/CouponReceiveCard.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import { useCartStore } from '@/stores/cart'
import { useNotificationStore } from '@/stores/notifications'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const loginPrompt = useLoginPromptStore()
const cart = useCartStore()

/* ---------- 상품 ---------- */
const detail = ref<ProductDetailResponse | null>(null)
const error = ref('')
const product = computed(() => detail.value && toProductSummary(detail.value, detail.value.category.parentId))
const stockLabel = computed(() => {
  const d = detail.value!
  return d.soldOut ? '품절' : d.stockQuantity <= 10 ? `${d.stockQuantity}개 남음` : '넉넉해요'
})
/** 값이 있는 항목만 보여 준다 (공공데이터라 비어 있는 항목이 많다) */
const longTexts = computed(() =>
  [
    { title: '알레르기 유발 성분', text: detail.value?.allergy },
    { title: '원재료', text: detail.value?.rawMaterials },
    { title: '영양 정보', text: detail.value?.nutrient },
  ].filter((t) => t.text),
)

/* ---------- 쿠폰 받기 ---------- */
const coupon = ref<ClaimableCoupon | null>(null)
const claimError = ref('')
/** 쿠폰은 부가 정보라 실패하면 카드만 숨긴다 */
const loadCoupon = async () => {
  const today = await fetchTodayCoupons().catch(() => [])
  const parentId = detail.value?.category.parentId
  coupon.value = today.find((c) => c.categoryId === parentId && (c.status === 'available' || c.status === 'already')) ?? null
}
const claim = async () => {
  const target = coupon.value
  if (!target) return
  if (!auth.isLoggedIn) {
    loginPrompt.ask(route.fullPath)
    return
  }
  claimError.value = ''
  target.status = 'claiming'
  const result = await claimCoupon(target.promo.id)
  target.status = result.status
  claimError.value = result.message ?? ''
}

/* ---------- 재입고 알림 ---------- */
/** null이면 아직 모른다 */
const subscribed = ref<boolean | null>(null)
const subscribing = ref(false)
const loadRestock = async () => {
  const id = Number(route.params.id)
  // 확인하지 못해도 신청은 할 수 있게 한다. 이미 신청했으면 눌렀을 때 서버가 알려 준다
  const value = auth.isLoggedIn && (await fetchRestockSubscribed(id).catch(() => false))
  if (id === Number(route.params.id)) subscribed.value = value
}
const toggleRestock = async () => {
  if (!auth.isLoggedIn) {
    loginPrompt.ask(route.fullPath)
    return
  }
  const id = Number(route.params.id)
  const next = !subscribed.value
  subscribing.value = true
  try {
    await (next ? subscribeRestock(id) : unsubscribeRestock(id))
    subscribed.value = next
    toast.value?.show(next ? '다시 들어오면 알려 드릴게요' : '재입고 알림을 취소했어요', undefined, { done: true })
  } catch (e) {
    const { code, message } = toApiError(e)
    if (code === 'STOCK409-RESTOCK_ALREADY_SUBSCRIBED') subscribed.value = true
    if (code === 'NOTIFICATION409-DISABLED') toast.value?.show('알림이 꺼져 있어요', '/my', { linkLabel: '알림 켜기', done: false })
    else toast.value?.show(message)
    // 그사이 다시 들어온 상품이면 구매 버튼이 나오게 한다
    if (code === 'STOCK409-AVAILABLE') refresh()
  } finally {
    subscribing.value = false
  }
}

/** 보던 화면을 그대로 둔 채 재고만 새로 맞춘다 */
const refresh = async () => {
  const id = Number(route.params.id)
  const found = await fetchProduct(id).catch(() => null)
  if (!found || id !== Number(route.params.id)) return
  detail.value = found
  if (found.soldOut) loadRestock()
}

const load = async () => {
  const id = Number(route.params.id)
  detail.value = null
  coupon.value = null
  subscribed.value = null
  error.value = ''
  try {
    const found = await fetchProduct(id)
    if (id !== Number(route.params.id)) return
    detail.value = found
    loadCoupon()
    if (found.soldOut) loadRestock()
  } catch (e) {
    error.value = toApiError(e).message
  }
}
watch(() => route.name === 'product' && route.params.id, (id) => id && load(), { immediate: true })

const notifications = useNotificationStore()
watch(
  () => notifications.latest,
  (n) => {
    if (n?.type !== 'RESTOCK' || n.targetId !== Number(route.params.id)) return
    notifications.read(n)
    refresh()
    toast.value?.show('상품이 다시 들어왔어요', undefined, { done: true })
  },
)

const toast = useTemplateRef<InstanceType<typeof BaseToast>>('toast')
const adding = ref(false)
const addToCart = async () => {
  if (!auth.isLoggedIn) {
    loginPrompt.ask(route.fullPath)
    return
  }
  adding.value = true
  try {
    await cart.add(Number(route.params.id))
    toast.value?.show('장바구니에 담았어요', '/cart')
  } catch (e) {
    toast.value?.show(toApiError(e).message)
  } finally {
    adding.value = false
  }
}
/**
 * 바로 구매 — 장바구니를 거치지 않고 이 상품만으로 주문서를 만든다.
 * **장바구니 항목을 기억하지 않는다** — 같은 상품이 장바구니에 있어도 결제 후 지우면 안 된다.
 */
const buying = ref(false)
const buyNow = async () => {
  if (!auth.isLoggedIn) {
    loginPrompt.ask(route.fullPath)
    return
  }
  buying.value = true
  try {
    const created = await createOrder([{ productId: Number(route.params.id), quantity: 1 }])
    router.push(`/orders/${created.orderId}/checkout`)
  } catch (e) {
    toast.value?.show(toApiError(e).message)
  } finally {
    buying.value = false
  }
}
</script>

<template>
  <PageLayout :padded="false">
    <template #header>
      <AppHeader title="" show-cart :cart-count="cart.count" @cart-click="router.push('/cart')" show-notice :notice-count="notifications.unread" @notice-click="router.push('/notifications')" />
    </template>

    <StatusHero v-if="error" title="상품을 불러오지 못했어요" icon="alert" tone="neutral">{{ error }}</StatusHero>
    <p v-else-if="!product || !detail" class="detail__loading" role="status">불러오는 중…</p>

    <template v-else>
      <div class="detail__hero">
        <ProductThumb :name="product.name" :tone="product.tone" :src="product.imageUrl" :size="260" :muted="detail.soldOut" />
      </div>

      <div class="detail__body">
        <section class="detail__head">
          <RouterLink :to="{ path: '/products', query: { categoryId: detail.category.id } }" class="detail__category">
            {{ detail.category.parentName }} › {{ detail.category.name }}
          </RouterLink>
          <h1 class="detail__name">{{ product.name }}</h1>
          <PriceTag :price="product.salePrice" :rate="product.discountRate" :original="product.originalPrice" size="lg" />
        </section>

        <CouponReceiveCard v-if="coupon" :promo="coupon.promo" :status="coupon.status" @claim="claim" @timeout="loadCoupon" />
        <NoticeBanner v-if="claimError" dot>{{ claimError }}</NoticeBanner>

        <SectionCard>
          <SummaryRow label="재고" :value="stockLabel" />
          <SummaryRow v-if="detail.capacity" label="용량" :value="detail.capacity" />
          <SummaryRow v-if="detail.manufacturer" label="제조사" :value="detail.manufacturer" />
        </SectionCard>

        <SectionCard v-for="t in longTexts" :key="t.title" :title="t.title">
          <p class="detail__desc">{{ t.text }}</p>
        </SectionCard>
      </div>
    </template>

    <template v-if="detail" #footer>
      <BaseToast ref="toast" />
      <BottomCTA>
        <template v-if="!detail.soldOut">
          <BaseButton variant="outline-brand" block :disabled="adding" @click="addToCart">장바구니 담기</BaseButton>
          <BaseButton block :disabled="buying" @click="buyNow">바로 구매</BaseButton>
        </template>
        <BaseButton v-else :variant="subscribed ? 'outline' : 'primary'" block :disabled="subscribed === null || subscribing" @click="toggleRestock">
          {{ subscribed ? '재입고 알림 취소' : '재입고 알림 받기' }}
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
  background: var(--color-bg-surface);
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

.detail__category {
  align-self: flex-start;
  min-height: var(--size-touch);
  display: flex;
  align-items: center;
  font-size: var(--text-sm);
  text-decoration: none;
}

.detail__loading {
  padding: var(--space-8) 0;
  text-align: center;
  color: var(--color-text-muted);
}

.detail__name {
  font-size: 20px;
  font-weight: var(--weight-black);
}

.detail__desc {
  font-size: var(--text-sm);
  line-height: 1.6;
  color: var(--color-text-secondary);
  overflow-wrap: anywhere;
}
</style>
