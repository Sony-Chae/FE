<script setup lang="ts">
/**
 * 설정 한 줄: 왼쪽에 굵은 이름과 설명, 오른쪽에 버튼. 마이의 "알레르기 · 등록하기/수정하기" 처럼
 * 값을 보여 주고 바꾸는 화면으로 보내는 줄에 쓴다. 켜고 끄는 줄은 BaseSwitch 를 쓴다 (글자 모양이 같다).
 */
defineProps<{
  /** 굵은 이름 (예: "알레르기") */
  label: string
  /** 이름 아래 설명·현재 값 (예: "땅콩 · 우유") */
  description?: string
}>()

defineSlots<{
  /** 오른쪽 버튼 */
  action?(): unknown
}>()
</script>

<template>
  <div class="setting-row">
    <span class="setting-row__text">
      <span class="setting-row__label">{{ label }}</span>
      <span v-if="description" class="setting-row__description">{{ description }}</span>
    </span>
    <slot name="action" />
  </div>
</template>

<style scoped>
.setting-row {
  min-height: var(--size-touch);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.setting-row__text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-half);
}

.setting-row__label {
  font-size: var(--text-md);
  font-weight: var(--weight-bold);
}

.setting-row__description {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
</style>
