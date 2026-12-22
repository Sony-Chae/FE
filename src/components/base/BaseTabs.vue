<script setup lang="ts">
/**
 * 밑줄형 탭. v-model로 선택된 key를 주고받는다. (쿠폰함: 사용 가능 / 사용 완료 / 만료)
 * 탭이 많아 한 화면에 안 들어가면 scrollable로 옆으로 밀어 넘긴다. (상품 목록의 대분류)
 */
import SwipeRow from './SwipeRow.vue'

export interface TabItem {
  key: string
  label: string
  /** 라벨 뒤에 붙는 개수 */
  count?: number
}

defineProps<{
  /** 탭 목록 */
  tabs: TabItem[]
  /** 스크린리더용 탭 그룹 이름 */
  label: string
  /** 탭을 글자 너비대로 놓고 옆으로 밀어 넘긴다. 없으면 같은 너비로 나눈다 */
  scrollable?: boolean
  /** 왼쪽 정렬과 브랜드 색 밑줄 */
  compact?: boolean
  /** C안 지갑 등: 바탕 위에 활성 항목을 채워 표시 */
  segmented?: boolean
}>()

/** 선택된 탭 key */
const model = defineModel<string>({ required: true })
</script>

<template>
  <component
    :is="scrollable ? SwipeRow : 'div'"
    role="tablist"
    :aria-label="label"
    :active="scrollable ? model : undefined"
    class="base-tabs"
    :class="{ 'base-tabs--scrollable': scrollable, 'base-tabs--compact': compact, 'base-tabs--segmented': segmented }"
  >
    <button
      v-for="tab in tabs"
      :key="tab.key"
      type="button"
      role="tab"
      class="base-tabs__tab"
      :class="{ 'base-tabs__tab--active': model === tab.key }"
      :aria-selected="model === tab.key"
      @click="model = tab.key"
    >
      {{ tab.count === undefined ? tab.label : `${tab.label} ${tab.count}` }}
    </button>
  </component>
</template>

<style scoped>
.base-tabs {
  display: flex;
}

.base-tabs__tab {
  flex: 1 1 0;
  height: var(--size-touch);
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  font-size: var(--text-md);
  font-weight: var(--weight-semibold);
  box-shadow: inset 0 -3px 0 transparent;
  cursor: pointer;
}

.base-tabs--scrollable .base-tabs__tab {
  flex: 0 0 auto;
  padding: 0 var(--space-3);
  white-space: nowrap;
}

.base-tabs__tab--active {
  color: var(--color-text-primary);
  font-weight: var(--weight-black);
  box-shadow: inset 0 -3px 0 var(--color-text-primary);
}

.base-tabs--compact {
  gap: var(--space-6);
  padding-inline: var(--space-page-x);
}

.base-tabs--compact .base-tabs__tab {
  position: relative;
  flex: none;
  padding: 0;
  font-size: var(--text-lg);
}

.base-tabs--compact .base-tabs__tab::after {
  content: '';
  position: absolute;
  inset-block: 0;
  left: 50%;
  width: var(--size-touch);
  transform: translateX(-50%);
}

.base-tabs--compact .base-tabs__tab--active {
  color: var(--color-text-brand);
  box-shadow: inset 0 -3px var(--color-brand);
  font-weight: var(--weight-heavy);
}

.base-tabs--segmented {
  gap: var(--space-1);
  padding: var(--space-1);
  border-radius: var(--radius-full);
  background: var(--color-bg-app);
}

.base-tabs--segmented .base-tabs__tab {
  min-width: 0;
  padding: 0 var(--space-2);
  border-radius: var(--radius-full);
  box-shadow: none;
  font-size: var(--text-sm);
  white-space: nowrap;
}

.base-tabs--segmented .base-tabs__tab--active {
  background: var(--color-brand);
  color: var(--color-text-on-brand);
  box-shadow: none;
}
</style>
