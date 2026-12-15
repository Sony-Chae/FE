<script setup lang="ts">
/**
 * 10 쿠폰함 — 로그인해야 들어올 수 있다.
 * 상태 탭: 사용 가능 / 사용 완료 / 만료. 탭마다 커서 페이징(무한 스크롤). 개수는 API가 주지 않아 표시하지 않는다.
 * API(쿠폰): GET /api/users/me/coupons?status=&cursor=
 * 타임세일 쿠폰 안내는 이 레포 범위가 아니다.
 */
import { ref, useTemplateRef, watch } from 'vue'
import { fetchMyCoupons } from '@/api/coupons'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseTabs, { type TabItem } from '@/components/base/BaseTabs.vue'
import CouponCard from '@/components/composite/CouponCard.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import { useInfiniteList } from '@/composables/useInfiniteList'
import type { CouponStatus } from '@/types/domain'
import { useNotificationStore } from '@/stores/notifications'
import { useRouter } from 'vue-router'

const router = useRouter()
const notifications = useNotificationStore()

const tab = ref<CouponStatus>('AVAILABLE')
const tabs: TabItem[] = [
  { key: 'AVAILABLE', label: '사용 가능' },
  { key: 'USED', label: '사용 완료' },
  { key: 'EXPIRED', label: '만료' },
]

const bottom = useTemplateRef<HTMLElement>('bottom')
const { items, loading, loaded, error, loadMore, reset } = useInfiniteList((cursor) => fetchMyCoupons(tab.value, cursor), bottom)
watch(tab, reset, { immediate: true })
</script>

<template>
  <PageLayout>
    <template #header>
      <AppHeader variant="title" title="쿠폰함" show-notice :notice-count="notifications.unread" @notice-click="router.push('/notifications')">
        <BaseTabs v-model="tab" :tabs="tabs" label="쿠폰 상태" />
      </AppHeader>
    </template>

    <BaseButton variant="outline-brand" size="md" block to="/coupons/today">오늘의 쿠폰 받으러 가기</BaseButton>

    <CouponCard
      v-for="c in items"
      :key="c.id"
      :coupon="c"
      :to="{ path: '/products', query: c.categoryId === null ? {} : { categoryId: c.categoryId } }"
    />

    <template v-if="error">
      <NoticeBanner dot>{{ error }}</NoticeBanner>
      <BaseButton variant="outline" size="md" block @click="loadMore">다시 시도</BaseButton>
    </template>
    <p v-else-if="loading" class="coupons__status" role="status">불러오는 중…</p>
    <p v-else-if="loaded && !items.length" class="coupons__status">쿠폰이 없어요</p>
    <div ref="bottom" aria-hidden="true" />

    <template #footer><BottomTabBar /></template>
  </PageLayout>
</template>

<style scoped>
.coupons__status {
  padding: var(--space-8) 0;
  text-align: center;
  color: var(--color-text-muted);
}
</style>
