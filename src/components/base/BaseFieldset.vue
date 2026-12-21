<script setup lang="ts">
/**
 * 선택 항목을 묶는 무테 필드셋. 데이터는 부모가 제공한다.
 */
defineSlots<{
  /** 범례와 입력 항목 */
  default(): unknown
}>()
</script>

<template>
  <fieldset class="field-group"><slot /></fieldset>
</template>

<style scoped>
.field-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  border: 0;
}
</style>
