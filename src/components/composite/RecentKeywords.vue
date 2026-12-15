<script setup lang="ts">
/**
 * 최근 검색어. 누르면 다시 검색하고, ×로 하나씩 또는 "전체 삭제"로 모두 지운다.
 * 검색어가 없으면 안내 문구(empty slot)를 보여 준다.
 * 데이터: (회원) GET·DELETE /api/users/me/recent-searches
 */
import BaseIcon from '@/components/base/BaseIcon.vue'

defineProps<{
  /** 검색어 (최신순 최대 6개) */
  keywords: string[]
}>()

defineEmits<{
  /** 검색어를 눌렀다 */
  select: [keyword: string]
  /** 검색어 하나의 ×를 눌렀다 */
  remove: [keyword: string]
  /** "전체 삭제"를 눌렀다 */
  clear: []
}>()

defineSlots<{
  /** 검색어가 없을 때의 안내 */
  empty?(): unknown
}>()
</script>

<template>
  <section class="recent" aria-label="최근 검색어">
    <div class="recent__head">
      <h2 class="recent__title">최근 검색어</h2>
      <button v-if="keywords.length" type="button" class="recent__clear" @click="$emit('clear')">전체 삭제</button>
    </div>
    <ul v-if="keywords.length" class="recent__list">
      <li v-for="k in keywords" :key="k" class="recent__chip">
        <button type="button" class="recent__word" @click="$emit('select', k)">{{ k }}</button>
        <button type="button" class="recent__remove" :aria-label="`${k} 검색어 삭제`" @click="$emit('remove', k)">
          <BaseIcon name="close" :size="14" />
        </button>
      </li>
    </ul>
    <p v-else class="recent__empty"><slot name="empty">최근 검색어가 없어요</slot></p>
  </section>
</template>

<style scoped>
.recent__head {
  min-height: var(--size-touch);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.recent__title {
  font-size: var(--text-lg);
  font-weight: var(--weight-heavy);
}

.recent__clear {
  min-height: var(--size-touch);
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-secondary);
  font-size: var(--text-xs);
  cursor: pointer;
}

.recent__list {
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  list-style: none;
}

.recent__chip {
  max-width: 100%;
  display: flex;
  border: 1px solid var(--color-border-dashed);
  border-radius: var(--radius-full);
}

.recent__word,
.recent__remove {
  height: var(--size-touch);
  border: 0;
  background: transparent;
  cursor: pointer;
}

.recent__word {
  min-width: 0;
  padding: 0 0 0 var(--space-4);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--text-sm);
}

.recent__remove {
  flex: 0 0 auto;
  width: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-muted);
}

.recent__empty {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}
</style>
