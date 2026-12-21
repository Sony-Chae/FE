<script setup lang="ts">
/**
 * 짧은 상태·라벨 표시. (예: "오늘 20:00 타임세일", "방금", "기본", "결제 완료", "LIVE")
 * 숫자 카운트 뱃지(장바구니 개수)는 count 를 쓴다.
 */
withDefaults(
  defineProps<{
    /** 색 조합 */
    tone?: 'brand' | 'brand-soft' | 'sale' | 'sale-soft' | 'highlight' | 'inverse' | 'neutral' | 'info-soft'
    /** square=모서리 4~6px, pill=완전 둥근 */
    shape?: 'square' | 'pill'
    /** 앞에 작은 점 (LIVE, 알림) */
    dot?: boolean
  }>(),
  { tone: 'brand', shape: 'square', dot: false },
)

defineSlots<{ default(): unknown }>()
</script>

<template>
  <span class="base-badge" :class="[`base-badge--${tone}`, `base-badge--${shape}`]">
    <span v-if="dot" class="base-badge__dot" aria-hidden="true" />
    <slot />
  </span>
</template>

<style scoped>
.base-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1-5);
  align-self: flex-start;
  padding: var(--space-tight) var(--space-2);
  border-radius: var(--radius-xs);
  font-size: var(--text-caption);
  font-weight: var(--weight-heavy);
  line-height: 1.4;
  white-space: nowrap;
}

.base-badge--pill {
  border-radius: var(--radius-full);
  padding: var(--space-1) var(--space-2-5);
  font-size: var(--text-xs);
}

.base-badge__dot {
  width: 7px;
  height: 7px;
  border-radius: var(--radius-round);
  background: var(--badge-dot, currentcolor);
}

.base-badge--brand {
  background: var(--color-brand);
  color: var(--color-text-on-brand);
}

.base-badge--brand-soft {
  background: var(--color-bg-brand-soft);
  color: var(--color-text-brand-strong);
}

.base-badge--sale {
  background: var(--color-sale);
  color: var(--color-text-on-brand);
}

.base-badge--sale-soft {
  background: var(--color-bg-sale-soft);
  color: var(--color-sale-pressed);
}

.base-badge--highlight {
  background: var(--color-highlight);
  color: var(--color-text-primary);
}

.base-badge--inverse {
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
}

.base-badge--info-soft {
  background: var(--color-bg-info-soft);
  color: var(--color-text-info-strong);
}

.base-badge--neutral {
  background: var(--color-bg-disabled);
  color: var(--color-text-secondary);
}
</style>
