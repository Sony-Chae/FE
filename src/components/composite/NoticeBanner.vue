<script setup lang="ts">
/**
 * 한 줄 안내 띠.
 * - warning(노랑): 주의·안내 ("타임세일 쿠폰은 세일이 끝나면 사라져요", "아직 12개 남아 있어요")
 * - brand(연두): 긍정 상태 ("서교동에서 샤인머스캣을 담았어요")
 * 앞에 빨간 점(dot) 또는 badge 슬롯을 둘 수 있다.
 */
withDefaults(
  defineProps<{
    tone?: 'warning' | 'brand'
    /** 앞에 빨간 점 */
    dot?: boolean
    /** 한 줄로 자르고 말줄임 */
    truncate?: boolean
  }>(),
  { tone: 'warning', dot: false, truncate: false },
)

defineSlots<{
  /** 안내 문구 (strong으로 강조 가능) */
  default(): unknown
  /** 앞쪽 뱃지 (BaseBadge) */
  badge?(): unknown
}>()
</script>

<template>
  <div class="notice-banner" :class="`notice-banner--${tone}`" role="status">
    <span v-if="dot" class="notice-banner__dot" aria-hidden="true" />
    <slot name="badge" />
    <span class="notice-banner__text" :class="{ 'notice-banner__text--truncate': truncate }"><slot /></span>
  </div>
</template>

<style scoped>
.notice-banner {
  display: flex;
  align-items: center;
  gap: var(--space-2-5);
  padding: var(--space-3) var(--space-3-5);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  text-align: left;
}

/* 배경을 정하는 쪽이 글자색도 정한다 — 안 정하면 부모 색을 물려받아,
   초록 배경 화면(PageLayout background="brand")에서 흰 글씨가 되어 읽히지 않는다 */
.notice-banner--warning {
  background: var(--color-bg-warning);
  color: var(--color-text-primary);
}

.notice-banner--brand {
  background: var(--color-bg-brand-soft);
  color: var(--color-text-primary);
}

.notice-banner__dot {
  flex: 0 0 auto;
  width: 8px;
  height: 8px;
  border-radius: var(--radius-round);
  background: var(--color-sale);
}

.notice-banner__text {
  min-width: 0;
}

.notice-banner__text--truncate {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
