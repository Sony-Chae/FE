<script setup lang="ts">
/**
 * 검색어 자동완성 목록. 검색 화면에서 입력 중일 때만 입력창 아래에 보여 준다.
 * 입력한 글자와 겹치는 부분을 초록으로 강조한다.
 * 데이터: (상품) GET /api/products/suggestions
 */
import type { SearchSuggestion } from '@/types/domain'
import BaseIcon from '@/components/base/BaseIcon.vue'

const props = defineProps<{
  /** 자동완성 항목 (최대 5개) */
  items: SearchSuggestion[]
  /** 지금 입력한 글자. 강조에 쓴다 */
  keyword: string
}>()

defineEmits<{
  /** 항목을 눌렀다. 상품명으로 검색하면 된다 */
  select: [name: string]
}>()

/** 이름을 [앞, 겹치는 부분, 뒤]로 나눈다 */
const split = (name: string) => {
  const at = name.toLowerCase().indexOf(props.keyword.toLowerCase())
  const end = at + props.keyword.length
  return at < 0 ? [name, '', ''] : [name.slice(0, at), name.slice(at, end), name.slice(end)]
}
</script>

<template>
  <ul class="suggest" aria-label="자동완성">
    <li v-for="s in items" :key="`${s.name}-${s.categoryId}`">
      <button type="button" class="suggest__item" @click="$emit('select', s.name)">
        <BaseIcon name="search" :size="18" class="suggest__icon" />
        <span class="suggest__name">{{ split(s.name)[0] }}<strong>{{ split(s.name)[1] }}</strong>{{ split(s.name)[2] }}</span>
        <span class="suggest__category">{{ s.categoryName }}</span>
      </button>
    </li>
  </ul>
</template>

<style scoped>
.suggest {
  margin: 0;
  padding: 0;
  list-style: none;
}

.suggest__item {
  width: 100%;
  min-height: 48px;
  padding: 0;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  border: 0;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.suggest__item:active {
  background: var(--color-bg-app);
}

.suggest__icon,
.suggest__category {
  color: var(--color-text-muted);
}

.suggest__name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.suggest__name strong {
  color: var(--color-text-brand);
}

.suggest__category {
  flex: 0 0 auto;
  font-size: var(--text-xs);
}
</style>
