<script setup lang="ts">
/**
 * 간격이 좁은 안내 목록. 각 항목의 데이터는 호출부에서 제공한다.
 */
defineSlots<{
  /** 목록의 li 항목 */
  default(): unknown
}>()
</script>

<template>
  <ul class="base-list"><slot /></ul>
</template>

<style scoped>
.base-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  font-size: var(--text-sm);
}
</style>
