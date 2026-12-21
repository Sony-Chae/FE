<script setup lang="ts">
/**
 * 라벨을 함께 누를 수 있는 체크박스. 선택 상태는 부모와 동기화한다.
 */
defineProps<{
  /** 작은 라벨 사용 */
  small?: boolean
}>()
/** 현재 선택 여부 */
const selected = defineModel<boolean>({ required: true })
defineSlots<{
  /** 선택할 항목 */
  default(): unknown
}>()
</script>

<template>
  <label class="checkbox" :class="{ 'checkbox--small': small }">
    <input v-model="selected" type="checkbox" />
    <slot />
  </label>
</template>

<style scoped>
.checkbox {
  display: flex;
  align-items: center;
  gap: var(--space-2-5);
  min-height: var(--size-touch);
  font-weight: var(--weight-bold);
}

.checkbox--small {
  font-size: var(--text-sm);
}

.checkbox input {
  width: 20px;
  height: 20px;
  margin: 0;
  accent-color: var(--color-brand);
}
</style>
