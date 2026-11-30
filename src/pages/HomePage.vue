<script setup lang="ts">
/**
 * 02 홈 · 일반 피드 (캔버스: 02 홈 · 쿠폰 배너 + 일반 피드 + TOP 5)
 * API
 * - GET /api/home — 카테고리·할인 상품 (상품 담당, 60초 캐시)
 * - GET /api/rankings/best-sellers?days=3&size=5 — 최근 3일 판매량 TOP 5 (피드/순위, 나)
 * - GET /api/cart → summary.count — 헤더 장바구니 배지 (나)
 * - 쿠폰 배너: 기간 한정 쿠폰 홍보 (쿠폰 담당 데이터, 누르면 쿠폰함)
 * 타임세일 영역은 타임세일 담당이 이 화면에 따로 붙인다 (배너 아래 자리).
 */
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'
import SearchInput from '@/components/base/SearchInput.vue'
import BaseCarousel from '@/components/base/BaseCarousel.vue'
import CouponBanner from '@/components/composite/CouponBanner.vue'
import CategoryGrid from '@/components/composite/CategoryGrid.vue'
import RankingList from '@/components/composite/RankingList.vue'
import ProductCard from '@/components/composite/ProductCard.vue'
import { bestSellers, cartSummary, categories, couponPromos, deals } from '@/mocks/data'

const router = useRouter()
const keyword = ref('')
</script>

<template>
  <PageLayout>
    <template #header>
      <AppHeader variant="home" :cart-count="cartSummary.count" @cart-click="router.push('/cart')">
        <SearchInput v-model="keyword" />
      </AppHeader>
    </template>

    <BaseCarousel :count="couponPromos.length" label="쿠폰 이벤트" :autoplay="5000">
      <CouponBanner v-for="p in couponPromos" :key="p.id" :promo="p" to="/coupons" />
    </BaseCarousel>

    <CategoryGrid :items="categories" />

    <RankingList :items="bestSellers" updated-label="10분 전 갱신" />

    <section class="home__section">
      <div class="home__section-head">
        <h2 class="home__section-title">지금 할인 중</h2>
        <RouterLink to="/" class="home__more">전체보기</RouterLink>
      </div>
      <div class="home__deals">
        <ProductCard
          v-for="d in deals"
          :key="d.id"
          layout="vertical"
          :name="d.name"
          :tone="d.tone"
          :price="d.salePrice"
          :rate="d.discountRate"
          :to="`/products/${d.id}`"
        />
      </div>
    </section>

    <template #footer><BottomTabBar /></template>
  </PageLayout>
</template>

<style scoped>
.home__section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.home__section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.home__section-title {
  font-size: var(--text-2xl);
  font-weight: var(--weight-black);
}

.home__more {
  min-height: 32px;
  display: flex;
  align-items: center;
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  text-decoration: none;
}

.home__deals {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  scrollbar-width: none;
}
</style>
