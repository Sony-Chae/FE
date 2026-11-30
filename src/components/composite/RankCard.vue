<script setup lang="ts">
/**
 * 동네 대항전 순위 블록. 왼쪽 원형 순위 + 오른쪽 설명.
 * - inverse(검정): 결제 완료 "망원동에 +1 했어요"
 * - brand-soft(연두): 배송지 "기본 배송지의 동네로 동네 대항전에 참여해요"
 */
withDefaults(
  defineProps<{
    /** 순위 숫자 */
    rank: number
    tone?: 'inverse' | 'brand-soft'
  }>(),
  { tone: 'inverse' },
)

defineSlots<{ default(): unknown }>()
</script>

<template>
  <section class="rank-card" :class="`rank-card--${tone}`">
    <span class="rank-card__rank">{{ rank }}위</span>
    <span class="rank-card__text"><slot /></span>
  </section>
</template>

<style scoped>
.rank-card {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 14px var(--space-4);
  border-radius: var(--radius-lg);
}

.rank-card--inverse {
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
}

.rank-card--brand-soft {
  background: var(--color-bg-brand-soft);
}

.rank-card__rank {
  flex: 0 0 auto;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-weight: var(--weight-black);
}

.rank-card--inverse .rank-card__rank {
  background: var(--color-highlight);
  color: var(--color-text-primary);
}

.rank-card--brand-soft .rank-card__rank {
  background: var(--color-brand);
  color: var(--color-highlight);
}

.rank-card__text {
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
}

.rank-card__text :deep(.muted) {
  color: var(--color-text-on-inverse-muted);
}
</style>
