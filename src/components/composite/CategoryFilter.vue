<script setup lang="ts">
/**
 * 상품 목록의 카테고리 필터. 대분류는 밑줄 탭, 고른 대분류의 세부 카테고리는 그 아래 연한 띠의 칩으로 나눠 보여 준다.
 * 두 줄 모두 옆으로 밀어 넘긴다. 대분류가 "전체"이거나 세부 카테고리가 하나뿐이면 아랫줄은 없다.
 * 데이터: (상품) GET /api/categories
 */
import { computed } from 'vue'
import type { CategoryResponse } from '@/types/domain'
import BaseChip from '@/components/base/BaseChip.vue'
import BaseTabs from '@/components/base/BaseTabs.vue'
import SwipeRow from '@/components/base/SwipeRow.vue'

const props = defineProps<{
  /** 카테고리 트리 */
  categories: CategoryResponse[]
}>()

/** 고른 카테고리 id (대분류 또는 세부). 전체면 undefined */
const model = defineModel<number>()

const parent = computed(() =>
  props.categories.find((c) => c.id === model.value || c.children.some((s) => s.id === model.value)),
)
const tabs = computed(() => [
  { key: '', label: '전체' },
  ...props.categories.map((c) => ({ key: String(c.id), label: c.name })),
])
const tab = computed({
  get: () => String(parent.value?.id ?? ''),
  set: (key) => {
    model.value = key ? Number(key) : undefined
  },
})
</script>

<template>
  <div class="category-filter">
    <BaseTabs v-model="tab" :tabs="tabs" label="카테고리" scrollable class="category-filter__tabs" />
    <nav v-if="parent && parent.children.length > 1" class="category-filter__sub" :aria-label="`${parent.name} 세부 카테고리`">
      <SwipeRow :key="parent.id" :active="model" class="category-filter__chips">
        <BaseChip tone="soft" :selected="model === parent.id" @click="model = parent.id">전체</BaseChip>
        <BaseChip v-for="s in parent.children" :key="s.id" tone="soft" :selected="model === s.id" @click="model = s.id">
          {{ s.name }}
        </BaseChip>
      </SwipeRow>
    </nav>
  </div>
</template>

<style scoped>
.category-filter__tabs {
  padding: 0 var(--space-2);
}

.category-filter__sub {
  border-top: 1px solid var(--color-border);
  background: var(--color-bg-surface);
}

.category-filter__chips {
  gap: var(--space-1-5);
  padding: var(--space-2) var(--space-4);
}
</style>
