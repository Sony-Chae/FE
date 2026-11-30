<script setup lang="ts">
/**
 * 10 쿠폰함 (쿠폰 담당 API · 프론트는 나)
 * API
 * - GET /coupons/me?status=AVAILABLE|USED|EXPIRED
 * 타임세일 쿠폰 안내는 타임세일 담당 화면에서 따로 붙인다.
 */
import { computed, ref } from 'vue'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'
import BaseTabs, { type TabItem } from '@/components/base/BaseTabs.vue'
import CouponCard from '@/components/composite/CouponCard.vue'
import type { CouponStatus } from '@/types/domain'
import { coupons } from '@/mocks/data'

const tab = ref<CouponStatus>('AVAILABLE')
const count = (s: CouponStatus) => coupons.filter((c) => c.status === s).length
const tabs = computed<TabItem[]>(() => [
  { key: 'AVAILABLE', label: '사용 가능', count: count('AVAILABLE') },
  { key: 'USED', label: '사용 완료', count: count('USED') },
  { key: 'EXPIRED', label: '만료', count: count('EXPIRED') },
])

const available = computed(() => coupons.filter((c) => c.status === 'AVAILABLE'))
const inactive = computed(() => coupons.filter((c) => c.status !== 'AVAILABLE'))
const filtered = computed(() => coupons.filter((c) => c.status === tab.value))
</script>

<template>
  <PageLayout>
    <template #header>
      <AppHeader variant="title" title="쿠폰함">
        <BaseTabs v-model="tab" :tabs="tabs" label="쿠폰 상태" />
      </AppHeader>
    </template>

    <template v-if="tab === 'AVAILABLE'">
      <CouponCard v-for="c in available" :key="c.id" :coupon="c" to="/" />
      <h2 v-if="inactive.length" class="coupons__sub">최근 사용·만료</h2>
      <CouponCard v-for="c in inactive" :key="c.id" :coupon="c" />
    </template>
    <template v-else>
      <CouponCard v-for="c in filtered" :key="c.id" :coupon="c" />
      <p v-if="!filtered.length" class="coupons__empty">쿠폰이 없어요</p>
    </template>

    <template #footer><BottomTabBar /></template>
  </PageLayout>
</template>

<style scoped>
.coupons__sub {
  margin-top: 10px;
  font-size: var(--text-md);
  font-weight: var(--weight-heavy);
  color: var(--color-text-secondary);
}

.coupons__empty {
  padding: var(--space-8) 0;
  text-align: center;
  color: var(--color-text-muted);
}
</style>
