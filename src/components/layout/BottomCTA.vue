<script setup lang="ts">
/**
 * 하단 고정 행동 영역. PageLayout의 footer 슬롯에 넣는다.
 * 안에 BaseButton을 1~2개 넣는다. (예: [수량] [지금 구매], [결제하기])
 * iPhone 홈 인디케이터 영역(safe-area)만큼 아래 여백을 자동으로 더한다.
 */
withDefaults(
  defineProps<{
    /** row=버튼 가로 배치, column=세로 배치(주 버튼 + 텍스트 링크) */
    direction?: 'row' | 'column'
  }>(),
  { direction: 'row' },
)

defineSlots<{ default(): unknown }>()
</script>

<template>
  <footer class="bottom-cta" :class="`bottom-cta--${direction}`">
    <slot />
  </footer>
</template>

<style scoped>
.bottom-cta {
  display: flex;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4) calc(var(--space-5-5) + var(--safe-bottom));
  background: var(--bottom-cta-bg, var(--color-bg-surface));
  border-top: var(--bottom-cta-border, 1px solid var(--color-border));
}

.bottom-cta--column {
  flex-direction: column;
  gap: var(--space-1-5);
}

.bottom-cta--row > :deep(:last-child) {
  flex: 1 1 auto;
}
</style>
