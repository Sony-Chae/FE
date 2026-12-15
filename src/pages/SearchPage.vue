<script setup lang="ts">
/**
 * S1 검색 — 홈·상품 목록의 검색창을 누르면 열린다. 검색하면 /products?keyword= 로 간다.
 * 쿼리: ?keyword= (검색 결과에서 검색어를 고치러 돌아올 때 채워 둘 값)
 * API
 * - (상품) GET /api/products/suggestions — 입력을 멈추고 0.3초 뒤 자동완성
 * - (상품) GET /api/popular-searches — 인기 검색어
 * - (회원) GET·DELETE /api/users/me/recent-searches — 최근 검색어. 저장은 서버가 검색할 때 한다
 * 자동완성·인기 검색어는 실패해도 검색은 할 수 있으므로 조용히 숨긴다.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toApiError } from '@/api/http'
import {
  deleteAllRecentKeywords,
  deleteRecentKeyword,
  fetchPopularKeywords,
  fetchRecentKeywords,
  fetchSuggestions,
  KEYWORD_MAX,
} from '@/api/search'
import { useAuthStore } from '@/stores/auth'
import type { SearchSuggestion } from '@/types/domain'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import SearchInput from '@/components/base/SearchInput.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import PopularKeywords from '@/components/composite/PopularKeywords.vue'
import RecentKeywords from '@/components/composite/RecentKeywords.vue'
import SearchSuggestList from '@/components/composite/SearchSuggestList.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const keyword = ref(typeof route.query.keyword === 'string' ? route.query.keyword : '')
const trimmed = computed(() => keyword.value.trim())

const search = (word: string) => {
  // 상품명은 서버의 검색어 제한보다 길 수 있다
  const q = word.trim().slice(0, KEYWORD_MAX)
  // 검색 ↔ 결과를 오가도 방문 기록이 쌓이지 않게 바꿔치기한다 → 폰의 뒤로가기로도 한 번에 빠져나간다
  if (q) router.replace({ path: '/products', query: { keyword: q } })
}

/* ---------- 자동완성 ---------- */
const suggestions = ref<SearchSuggestion[]>([])
let timer: ReturnType<typeof setTimeout> | undefined
let request: AbortController | undefined
const cancelSuggest = () => {
  clearTimeout(timer)
  request?.abort()
}
watch(trimmed, (q) => {
  cancelSuggest()
  if (!q) {
    suggestions.value = []
    return
  }
  timer = setTimeout(async () => {
    const mine = (request = new AbortController())
    const found = await fetchSuggestions(q, mine.signal).catch(() => [])
    if (!mine.signal.aborted) suggestions.value = found
  }, 300)
})
onBeforeUnmount(cancelSuggest)

/* ---------- 최근 · 인기 검색어 ---------- */
const recent = ref<string[]>([])
const recentLoaded = ref(false)
const popular = ref<string[]>([])
const error = ref('')

const loadRecent = async () => {
  if (!auth.isLoggedIn) return
  try {
    recent.value = await fetchRecentKeywords()
    recentLoaded.value = true
  } catch (e) {
    error.value = toApiError(e).message
  }
}

/** 화면에서 먼저 지우고, 서버가 실패하면 원래 목록을 다시 불러온다 */
const removeRecent = async (rest: string[], request: () => Promise<unknown>) => {
  error.value = ''
  recent.value = rest
  try {
    await request()
  } catch (e) {
    await loadRecent()
    error.value = toApiError(e).message
  }
}
const removeOne = (word: string) =>
  removeRecent(
    recent.value.filter((k) => k !== word),
    () => deleteRecentKeyword(word),
  )
const removeAll = () => removeRecent([], deleteAllRecentKeywords)

onMounted(async () => {
  loadRecent()
  popular.value = await fetchPopularKeywords().catch(() => [])
})
</script>

<template>
  <PageLayout background="surface">
    <template #header>
      <!-- 어디서 들어왔든(검색 결과 포함) 뒤로가기는 홈으로 간다 -->
      <AppHeader back-to="/">
        <template #search>
          <form role="search" @submit.prevent="search(keyword)">
            <SearchInput v-model="keyword" autofocus :maxlength="KEYWORD_MAX" />
          </form>
        </template>
      </AppHeader>
    </template>

    <h1 class="sr-only">상품 검색</h1>
    <SearchSuggestList v-if="suggestions.length" :items="suggestions" :keyword="trimmed" @select="search" />

    <NoticeBanner v-if="error" dot>{{ error }}</NoticeBanner>
    <RecentKeywords v-if="!auth.isLoggedIn || recentLoaded" :keywords="recent" @select="search" @remove="removeOne" @clear="removeAll">
      <template v-if="!auth.isLoggedIn" #empty>
        <RouterLink :to="{ path: '/login', query: { redirect: '/search' } }">로그인</RouterLink>하면 최근 검색어를 볼 수 있어요
      </template>
    </RecentKeywords>
    <PopularKeywords v-if="popular.length" :keywords="popular" @select="search" />
  </PageLayout>
</template>
