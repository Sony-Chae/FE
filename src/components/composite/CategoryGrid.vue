<script setup lang="ts">
/**
 * 홈의 4열 카테고리 아이콘 그리드. 각 항목은 톤 배경 원 + 그림 + 이름. 대분류는 카테고리 API에서 온다.
 * 그림(icon)이 없는 카테고리는 원 안에 약칭(short)을 보여 준다.
 */
import type { Category } from '@/types/domain'

defineProps<{
  /** 대분류 목록 */
  items: Category[]
}>()

defineEmits<{
  /** 카테고리 선택 */
  select: [key: string]
}>()
</script>

<template>
  <nav aria-label="카테고리" class="category-grid">
    <button
      v-for="c in items"
      :key="c.key"
      type="button"
      class="category-grid__item"
      @click="$emit('select', c.key)"
    >
      <span class="category-grid__icon" :class="`category-grid__icon--${c.tone}`" aria-hidden="true">
        <img v-if="c.icon" :src="c.icon" alt="" class="category-grid__image" />
        <template v-else>{{ c.short }}</template>
      </span>
      <!-- 이름이 길면 단어 중간이 아니라 "·" 뒤에서 줄을 바꾼다 -->
      <span class="category-grid__name"><template v-for="(word, i) in c.name.split('·')" :key="i"><template v-if="i">·<wbr /></template>{{ word }}</template></span>
    </button>
  </nav>
</template>

<style scoped>
.category-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-3) var(--space-1-5);
  padding: var(--space-3) var(--section-inset-x, var(--space-2));
  border-radius: var(--radius-lg);
  background: var(--color-bg-section);
}

.category-grid__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1-5);
  border: 0;
  background: transparent;
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  cursor: pointer;
}

.category-grid__icon {
  width: 52px;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-round);
  font-size: var(--text-sm);
  font-weight: var(--weight-black);
  color: var(--color-text-secondary);
}

.category-grid__name {
  word-break: keep-all;
  overflow-wrap: anywhere;
}

.category-grid__image {
  width: 36px;
  height: 36px;
}

.category-grid__icon--red { background: var(--tint-red); }
.category-grid__icon--green { background: var(--tint-green); }
.category-grid__icon--blue { background: var(--tint-blue); }
.category-grid__icon--yellow { background: var(--tint-yellow); }
.category-grid__icon--orange { background: var(--tint-orange); }
.category-grid__icon--purple { background: var(--tint-purple); }
.category-grid__icon--neutral { background: var(--tint-neutral); }
</style>
