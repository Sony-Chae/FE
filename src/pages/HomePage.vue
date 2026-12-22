<script setup lang="ts">
/**
 * 02 홈 · 일반 피드
 * 구성: 쿠폰 배너(누르면 쿠폰 받기) · 카테고리 · 많이 팔린 TOP 10 · 지금 할인 중 · 헤더 장바구니 배지
 * API
 * - (쿠폰) GET /api/coupons/today — 발급 중인 회차, 없으면 다음 회차
 * - (상품) GET /api/categories
 * - (상품) GET /api/products?discountOnly=true
 * - (상품) GET /api/products/best-sellers — 최근 3일 판매 순위
 * 영역마다 따로 불러와서 하나가 실패해도 나머지는 보인다.
 * 헤더 장바구니 개수는 stores/cart.ts (GET /api/cart), 안 읽은 알림 수는 stores/notifications.ts. 타임세일 영역은 이 레포에 없다.
 */
import SectionCard from '@/components/composite/SectionCard.vue'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { fetchTodayCoupons, type ClaimableCoupon } from '@/api/coupons'
import { toApiError } from '@/api/http'
import { fetchBestSellers, fetchCategories, fetchProducts, toCategory } from '@/api/products'
import { wonShort } from '@/utils/format'
import type { Category, ProductSummary, RankingItem } from '@/types/domain'
import { useCartStore } from '@/stores/cart'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import ShoppingAgent from '@/components/composite/ShoppingAgent.vue'
import PageLayout from '@/components/layout/PageLayout.vue'
import BaseLoading from '@/components/base/BaseLoading.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import SearchInput from '@/components/base/SearchInput.vue'
import BaseCarousel from '@/components/base/BaseCarousel.vue'
import CouponBanner from '@/components/composite/CouponBanner.vue'
import CategoryGrid from '@/components/composite/CategoryGrid.vue'
import ProductCard from '@/components/composite/ProductCard.vue'
import RankingList from '@/components/composite/RankingList.vue'

const router = useRouter()
const cart = useCartStore()
const notifications = useNotificationStore()
const auth = useAuthStore()
/** 채소니 머리말 "OO님의 건강을 지키는" 에 쓸 이름. 로그인돼 있으면 한 번 불러 둔다 (실패해도 이름 없이 보인다) */
watch(
  () => auth.isLoggedIn,
  (loggedIn) => {
    if (loggedIn) auth.loadUser().catch(() => {})
  },
  { immediate: true },
)

/* ---------- 쿠폰 배너 ---------- */
const coupons = ref<ClaimableCoupon[]>([])
const promos = computed(() => {
  const open = coupons.value.filter((c) => c.status === 'available' || c.status === 'already')
  // 대상 카테고리는 배너 제목에 있으므로 좁은 오른쪽 칸에는 금액 조건만 쓴다
  return (open.length ? open : coupons.value.filter((c) => c.status === 'upcoming').slice(0, 1)).map((c) => ({
    ...c.promo,
    condition: `${wonShort(c.minOrderAmount)} 이상`,
  }))
})
/** 배너는 홍보라서 실패하면 조용히 숨긴다 */
const loadCoupons = async () => {
  coupons.value = await fetchTodayCoupons().catch(() => [])
}

/* ---------- 카테고리 · 할인 상품 ---------- */
const categories = ref<Category[]>([])
const deals = ref<ProductSummary[]>([])
const error = ref('')
const productsLoading = ref(true)
const loadProducts = async () => {
  productsLoading.value = true
  error.value = ''
  try {
    const [tree, page] = await Promise.all([fetchCategories(), fetchProducts({ discountOnly: true, size: 10 })])
    categories.value = tree.map(toCategory)
    deals.value = page.content
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    productsLoading.value = false
  }
}

/* ---------- 많이 팔린 TOP 10 ---------- */
const best = ref<RankingItem[]>([])
/** 부가 정보라서 실패하거나 판매 내역이 없으면 조용히 숨긴다 */
const loadBest = async () => {
  best.value = await fetchBestSellers().catch(() => [])
}

onMounted(() => {
  loadBest()
  loadCoupons()
  loadProducts()
})
</script>

<template>
  <PageLayout background="surface">
    <template #header>
      <AppHeader
        variant="home"
        :cart-count="cart.count"
        :notice-count="notifications.unread"
        @cart-click="router.push('/cart')"
        @notice-click="router.push('/notifications')"
      >
        <SearchInput to="/search" />
      </AppHeader>
    </template>

    <ShoppingAgent compact :user-name="auth.user?.nickname" />

    <BaseCarousel v-if="promos.length" :count="promos.length" label="쿠폰 이벤트" :autoplay="5000">
      <CouponBanner v-for="p in promos" :key="p.id" :promo="p" to="/coupons/today" @timeout="loadCoupons" />
    </BaseCarousel>

    <template v-if="error">
      <StatusHero panel compact title="상품을 잠시 불러오지 못했어요" icon="refresh" tone="neutral">{{ error }}</StatusHero>
      <BaseButton size="md" block :loading="productsLoading" @click="loadProducts">다시 불러오기</BaseButton>
    </template>

    <BaseLoading v-if="productsLoading && !deals.length && !error" mode="cards" :count="4" label="장보기 상품을 불러오고 있어요" />

    <CategoryGrid
      v-if="categories.length"
      :items="categories"
      @select="(key) => router.push({ path: '/products', query: { categoryId: key } })"
    />

    <RankingList v-if="best.length" :items="best" :title="`많이 팔린 TOP ${best.length}`" />

    <SectionCard v-if="deals.length" heading="feed" eyebrow="SALE" title="지금 할인 중">
      <template #action><BaseButton variant="link" to="/products?discountOnly=true">전체보기</BaseButton></template>
      <div class="home__deals">
        <ProductCard
          v-for="d in deals"
          :key="d.id"
          layout="vertical"
          :name="d.name"
          :tone="d.tone"
          :image-url="d.imageUrl"
          :price="d.salePrice"
          :rate="d.discountRate"
          :to="`/products/${d.id}`"
        />
      </div>
    </SectionCard>

    <template #footer><BottomTabBar /></template>
  </PageLayout>
</template>

<style scoped>
.home__deals {
  display: flex;
  gap: var(--space-2-5);
  overflow-x: auto;
  scrollbar-width: none;
}
</style>
