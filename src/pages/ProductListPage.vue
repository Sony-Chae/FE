<script setup lang="ts">
/**
 * 상품 목록 · S2 검색 결과 — 검색 화면(/search), 카테고리, "전체보기"에서 들어온다.
 * 검색 결과의 뒤로가기는 이전 검색어가 아니라 홈으로 간다.
 * 조건은 모두 주소 쿼리에 둔다 (새로고침·뒤로가기·공유해도 같은 목록).
 * 쿼리: ?keyword=&categoryId=&discountOnly=true&includeSoldOut=true&sort=LATEST|PRICE_ASC|PRICE_DESC|NAME
 * API(상품)
 * - GET /api/products (커서 무한 스크롤), GET /api/products/count (같은 필터의 총 개수)
 * - GET /api/categories
 * 헤더 장바구니 개수는 stores/cart.ts (GET /api/cart).
 */
import BaseText from '@/components/base/BaseText.vue'
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchCategories, fetchProductCount, fetchProducts } from '@/api/products'
import { useCartStore } from '@/stores/cart'
import PageLayout from '@/components/layout/PageLayout.vue'
import BaseLoading from '@/components/base/BaseLoading.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseChip from '@/components/base/BaseChip.vue'
import SearchInput from '@/components/base/SearchInput.vue'
import BottomSheet from '@/components/composite/BottomSheet.vue'
import CategoryFilter from '@/components/composite/CategoryFilter.vue'
import ProductCard from '@/components/composite/ProductCard.vue'
import { useInfiniteList } from '@/composables/useInfiniteList'
import type { CategoryResponse, ProductFilter, ProductSort } from '@/types/domain'
import { useNotificationStore } from '@/stores/notifications'

const notifications = useNotificationStore()

const SORTS: { key: ProductSort; label: string }[] = [
  { key: 'LATEST', label: '최신순' },
  { key: 'PRICE_ASC', label: '낮은 가격순' },
  { key: 'PRICE_DESC', label: '높은 가격순' },
  { key: 'NAME', label: '이름순' },
]

const route = useRoute()
const router = useRouter()
const cart = useCartStore()

/* ---------- 조건 (주소 쿼리) ---------- */
const filter = computed<ProductFilter>(() => ({
  keyword: typeof route.query.keyword === 'string' ? route.query.keyword : undefined,
  categoryId: Number(route.query.categoryId) || undefined,
  discountOnly: route.query.discountOnly === 'true' || undefined,
  includeSoldOut: route.query.includeSoldOut === 'true' || undefined,
}))
const sort = computed(() => SORTS.find((s) => s.key === route.query.sort) ?? SORTS[0]!)

/** 조건을 바꾼다. undefined를 주면 그 조건을 지운다 */
const change = (patch: Record<string, string | undefined>) => router.replace({ query: { ...route.query, ...patch } })

const sortOpen = ref(false)
const pickSort = (key: ProductSort) => {
  sortOpen.value = false
  change({ sort: key })
}

/* ---------- 카테고리 ---------- */
const categories = ref<CategoryResponse[]>([])
/** 고른 대분류. 소분류를 골랐으면 그 부모 */
const parent = computed(() =>
  categories.value.find((c) => c.id === filter.value.categoryId || c.children.some((s) => s.id === filter.value.categoryId)),
)
onMounted(async () => {
  // 실패하면 칩만 안 보이고 목록은 그대로 쓸 수 있다
  categories.value = await fetchCategories().catch(() => [])
})

/* ---------- 목록 ---------- */
const bottom = useTemplateRef<HTMLElement>('bottom')
const { items, loading, loaded, error, loadMore, reset } = useInfiniteList(
  (cursor) => fetchProducts({ ...filter.value, sort: sort.value.key, cursor }),
  bottom,
)
const total = ref<number | null>(null)

watch(
  () => (route.name === 'products' ? JSON.stringify([filter.value, sort.value.key]) : null),
  async (key) => {
    if (key === null) return
    reset()
    total.value = null
    const current = filter.value
    const count = await fetchProductCount(current).catch(() => null)
    if (current === filter.value) total.value = count
  },
  { immediate: true },
)
</script>

<template>
  <PageLayout background="surface">
    <template #header>
      <AppHeader :title="parent?.name ?? '전체 상품'" :back-to="filter.keyword ? '/' : undefined" show-cart :cart-count="cart.count" @cart-click="router.push('/cart')" show-notice :notice-count="notifications.unread" @notice-click="router.push('/notifications')">
        <template v-if="filter.keyword" #search>
          <SearchInput :model-value="filter.keyword" label="검색어 바꾸기" replace :to="{ path: '/search', query: { keyword: filter.keyword } }" />
        </template>
        <SearchInput v-if="!filter.keyword" to="/search" placeholder="상품 이름으로 찾기" class="list__search" />
        <CategoryFilter
          v-if="categories.length"
          :categories="categories"
          :model-value="filter.categoryId"
          @update:model-value="(id) => change({ categoryId: id ? String(id) : undefined })"
        />
      </AppHeader>
    </template>

    <h1 v-if="filter.keyword" class="sr-only">'{{ filter.keyword }}' 검색 결과</h1>
    <div class="list__bar">
      <BaseText as="span" variant="count" class="tabular" role="status">{{ total === null ? '' : `${filter.keyword ? '검색 결과' : '상품'} ${total.toLocaleString('ko-KR')}개` }}</BaseText>
      <div class="list__options">
        <BaseChip :selected="filter.discountOnly" @click="change({ discountOnly: filter.discountOnly ? undefined : 'true' })">할인만</BaseChip>
        <BaseChip :selected="filter.includeSoldOut" @click="change({ includeSoldOut: filter.includeSoldOut ? undefined : 'true' })">
          품절 포함
        </BaseChip>
        <BaseChip @click="sortOpen = true">{{ sort.label }} ▾</BaseChip>
      </div>
    </div>

    <div class="list__grid">
      <ProductCard
        v-for="p in items"
        :key="p.id"
        layout="grid"
        :name="p.name"
        :tone="p.tone"
        :image-url="p.imageUrl"
        :price="p.salePrice"
        :rate="p.discountRate"
        :original="p.originalPrice"
        :sold-out="p.soldOut"
        :to="`/products/${p.id}`"
      />
    </div>

    <template v-if="error">
      <StatusHero panel compact title="상품 목록을 불러오지 못했어요" icon="refresh" tone="neutral">{{ error }}</StatusHero>
      <BaseButton size="md" block @click="loadMore">다시 불러오기</BaseButton>
    </template>
    <BaseLoading v-else-if="loading" :mode="items.length ? 'inline' : 'cards'" :count="4" label="상품을 불러오고 있어요" />
    <BaseText v-else-if="loaded && !items.length" as="p" variant="status">
      <template v-if="filter.keyword">'{{ filter.keyword }}'에 맞는 상품이 없어요.<br />띄어쓰기를 바꾸거나 다른 말로 찾아보세요.</template>
      <template v-else>조건에 맞는 상품이 없어요.<br />다른 카테고리로 찾아보세요.</template>
    </BaseText>
    <div ref="bottom" aria-hidden="true" />

    <BottomSheet v-model:open="sortOpen" label="정렬">
      <BaseButton
        v-for="s in SORTS"
        :key="s.key"
        :variant="s.key === sort.key ? 'primary' : 'outline'"
        size="md"
        block
        @click="pickSort(s.key)"
      >
        {{ s.label }}
      </BaseButton>
    </BottomSheet>
  </PageLayout>
</template>

<style scoped>
.list__search {
  width: auto;
  margin: 0 var(--space-4) var(--space-2);
}

.list__bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-2);
}

.list__options {
  display: flex;
  gap: var(--space-1-5);
}

.list__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4) var(--space-2-5);
}
</style>
