<script setup lang="ts">
/**
 * 10 쿠폰함 — 로그인해야 들어올 수 있다. 하단 탭에서 빠져 하위 화면(뒤로가기)이다 — 쿠폰 받기 화면의 [내 쿠폰함]으로 들어온다.
 * 상태 탭: 사용 가능 / 사용 완료 / 만료. 탭마다 커서 페이징(무한 스크롤). 개수는 API가 주지 않아 표시하지 않는다.
 * API(쿠폰): GET /api/users/me/coupons?status=&cursor=
 * 타임세일 쿠폰 안내는 이 레포 범위가 아니다.
 */
import BaseText from '@/components/base/BaseText.vue'
import { ref, useTemplateRef, watch } from 'vue'
import { fetchMyCoupons } from '@/api/coupons'
import PageLayout from '@/components/layout/PageLayout.vue'
import BaseLoading from '@/components/base/BaseLoading.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseTabs, { type TabItem } from '@/components/base/BaseTabs.vue'
import CouponCard from '@/components/composite/CouponCard.vue'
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
      <AppHeader title="쿠폰함" back-fallback="/my" show-notice :notice-count="notifications.unread" @notice-click="router.push('/notifications')">
        <BaseTabs v-model="tab" :tabs="tabs" label="쿠폰 상태" />
      </AppHeader>
    </template>

    <BaseButton class="coupons__today" variant="soft-brand" size="sm" to="/coupons/today">오늘의 쿠폰 받으러 가기 ›</BaseButton>

    <CouponCard
      v-for="c in items"
      :key="c.id"
      :coupon="c"
      :to="{ path: '/products', query: c.categoryId === null ? {} : { categoryId: c.categoryId } }"
    />

    <template v-if="error">
      <StatusHero panel compact title="쿠폰함을 불러오지 못했어요" icon="refresh" tone="neutral">{{ error }}</StatusHero>
      <BaseButton size="md" block @click="loadMore">다시 불러오기</BaseButton>
    </template>
    <BaseLoading v-else-if="loading" :mode="items.length ? 'inline' : 'rows'" :count="4" label="쿠폰함을 불러오고 있어요" />
    <BaseText v-else-if="loaded && !items.length" as="p" variant="status">쿠폰이 없어요</BaseText>
    <div ref="bottom" aria-hidden="true" />

  </PageLayout>
</template>

<style scoped>
.coupons__today {
  align-self: flex-end;
}
</style>
