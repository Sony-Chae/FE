<script setup lang="ts">
/**
 * 필터 칩. 여러 개 중 하나를 고르는 필터(주문 내역의 전체/결제 완료/취소·실패)에 쓴다.
 * tone="soft"는 탭 아래 세부 항목처럼 한 단계 낮은 필터에 쓴다.
 * 콘텐츠 영역을 바꾸는 전환이면 BaseTabs를 쓴다.
 */
withDefaults(
  defineProps<{
    /** 선택 여부 (aria-pressed로도 노출됨) */
    selected?: boolean
    /** solid=기본(선택하면 검정), soft=하위 단계(선택하면 연한 초록) */
    tone?: 'solid' | 'soft'
  }>(),
  { tone: 'solid' },
)

defineEmits<{ click: [event: MouseEvent] }>()
defineSlots<{ default(): unknown }>()
</script>

<template>
  <button
    type="button"
    class="base-chip"
    :class="[`base-chip--${tone}`, { 'base-chip--selected': selected }]"
    :aria-pressed="selected ? 'true' : 'false'"
    @click="$emit('click', $event)"
  >
    <slot />
  </button>
</template>

<style scoped>
.base-chip {
  height: 36px;
  padding: 0 var(--space-4);
  border-radius: var(--radius-full);
  border: 1px solid var(--color-border-dashed);
  background: var(--color-bg-surface);
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  cursor: pointer;
}

.base-chip--selected {
  background: var(--color-bg-inverse);
  border-color: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
}

.base-chip--soft {
  padding: 0 var(--space-3);
  border-color: transparent;
  font-weight: var(--weight-semibold);
}

.base-chip--soft.base-chip--selected {
  background: var(--color-bg-brand-soft);
  border-color: var(--color-brand);
  color: var(--color-text-brand-strong);
  font-weight: var(--weight-heavy);
}
</style>
