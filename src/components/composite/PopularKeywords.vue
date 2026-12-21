<script setup lang="ts">
/**
 * 인기 검색어 순위. 두 열로 1~5위, 6~10위를 보여 주고 3위까지 초록으로 강조한다.
 * 검색이 없던 날에는 빈 배열이 오므로 화면에서 통째로 숨긴다.
 * 데이터: (상품) GET /api/popular-searches — 최근 24시간, 5분마다 갱신
 */
defineProps<{
  /** 검색어 (1위부터 최대 10개) */
  keywords: string[]
}>()

defineEmits<{
  /** 검색어를 눌렀다 */
  select: [keyword: string]
}>()
</script>

<template>
  <section class="popular" aria-label="인기 검색어">
    <h2 class="popular__title">지금 많이 찾는 검색어</h2>
    <ol class="popular__list">
      <li v-for="(k, i) in keywords" :key="k">
        <button type="button" class="popular__item" @click="$emit('select', k)">
          <strong class="popular__rank tabular" :class="{ 'popular__rank--top': i < 3 }">{{ i + 1 }}</strong>
          <span class="popular__word">{{ k }}</span>
        </button>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.popular {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.popular__title {
  font-size: var(--text-lg);
  font-weight: var(--weight-heavy);
}

.popular__list {
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-rows: repeat(5, auto);
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-flow: column;
  column-gap: var(--space-3);
  list-style: none;
}

.popular__item {
  width: 100%;
  min-height: var(--size-touch);
  padding: 0;
  display: flex;
  align-items: center;
  gap: var(--space-2-5);
  border: 0;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.popular__rank {
  flex: 0 0 20px;
  font-weight: var(--weight-black);
  color: var(--color-text-muted);
}

.popular__rank--top {
  color: var(--color-text-brand);
}

.popular__word {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
