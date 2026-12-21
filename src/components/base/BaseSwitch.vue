<script setup lang="ts">
/**
 * 켜기·끄기 스위치 한 줄. 왼쪽에 이름과 설명, 오른쪽에 스위치가 있고 줄 전체를 누를 수 있다. (마이 · 재입고 알림)
 * size="sm"은 요약 줄(SummaryRow)과 나란히 놓을 때: 이름이 요약 줄 글자 크기·색이고 스위치가 작다. (AI 장바구니 · 다이어트)
 * 누르는 즉시 적용되는 설정에 쓴다. 저장 버튼을 눌러야 적용되는 값에는 쓰지 않는다.
 */
withDefaults(
  defineProps<{
  /** 켜져 있는지 (v-model) */
  modelValue: boolean
  /** 설정 이름 */
  label: string
  /** 이름 아래 설명 */
  description?: string
  /** 저장하는 중이거나 아직 값을 모를 때 */
  disabled?: boolean
  /** md=설정 화면의 한 줄(기본), sm=요약 줄과 같은 글자 크기에 작은 스위치 */
  size?: 'md' | 'sm'
  }>(),
  { size: 'md' },
)

defineEmits<{
  /** 눌러서 바뀔 값 */
  'update:modelValue': [value: boolean]
}>()
</script>

<template>
  <button
    type="button"
    role="switch"
    class="base-switch"
    :class="`base-switch--${size}`"
    :aria-checked="modelValue"
    :disabled="disabled"
    @click="$emit('update:modelValue', !modelValue)"
  >
    <span class="base-switch__text">
      <span class="base-switch__label">{{ label }}</span>
      <span v-if="description" class="base-switch__description">{{ description }}</span>
    </span>
    <span class="base-switch__track" :class="{ 'base-switch__track--on': modelValue }" aria-hidden="true">
      <span class="base-switch__thumb" />
    </span>
  </button>
</template>

<style scoped>
.base-switch {
  width: 100%;
  min-height: var(--size-touch);
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.base-switch:disabled {
  opacity: 0.5;
  cursor: default;
}

.base-switch__text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-half);
}

.base-switch__label {
  font-size: var(--text-md);
  font-weight: var(--weight-bold);
}

.base-switch__description {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.base-switch__track {
  flex: 0 0 auto;
  width: 48px;
  height: 28px;
  padding: var(--space-tight);
  border-radius: var(--radius-full);
  background: var(--color-text-muted);
  transition: background var(--duration-base) var(--ease-out);
}

.base-switch__track--on {
  background: var(--color-brand);
}

.base-switch__thumb {
  display: block;
  width: 22px;
  height: 22px;
  border-radius: var(--radius-round);
  background: var(--color-bg-surface);
  transition: transform var(--duration-base) var(--ease-out);
}

.base-switch__track--on .base-switch__thumb {
  transform: translateX(20px);
}

.base-switch--sm .base-switch__label {
  font-size: var(--text-sm);
  font-weight: var(--weight-regular);
  color: var(--color-text-secondary);
}

.base-switch--sm .base-switch__track {
  width: 40px;
  height: 24px;
}

.base-switch--sm .base-switch__thumb {
  width: 18px;
  height: 18px;
}

.base-switch--sm .base-switch__track--on .base-switch__thumb {
  transform: translateX(16px);
}

@media (prefers-reduced-motion: reduce) {
  .base-switch__track,
  .base-switch__thumb {
    transition: none;
  }
}
</style>
