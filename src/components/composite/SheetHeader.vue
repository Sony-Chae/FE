<script setup lang="ts">
/**
 * 시트 제목과 선택적 설명을 정렬한다. 부모가 조회한 내용을 슬롯으로 전달한다.
 */
defineProps<{
  /** 짧은 설명을 제목 옆에 표시 */
  inline?: boolean
}>()

defineSlots<{
  /** 제목 */
  default(): unknown
  /** 보조 설명 */
  description?(): unknown
}>()
</script>

<template>
  <div class="sheet-head" :class="{ 'sheet-head--inline': inline }">
    <h2><slot /></h2>
    <span v-if="$slots.description"><slot name="description" /></span>
  </div>
</template>

<style scoped>
.sheet-head {
  display: flex;
  flex-direction: column;
  gap: var(--space-half);
}

.sheet-head--inline {
  flex-direction: row;
  justify-content: space-between;
  align-items: baseline;
  gap: 0;
}

.sheet-head h2 {
  font-size: var(--text-sheet);
  font-weight: var(--weight-black);
}

.sheet-head span {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
</style>
