<script setup lang="ts">
/**
 * 페이지 간에 공유하는 제목, 안내문과 보조 문구. 데이터 요청 없이 원래 HTML 의미를 유지한다.
 */
withDefaults(defineProps<{
  /** 문서 구조에 맞는 요소 */
  as?: 'p' | 'span' | 'h1' | 'h2' | 'legend'
  /** 문구의 역할 */
  variant:
    | 'status'
    | 'feedback'
    | 'caption'
    | 'note'
    | 'label'
    | 'positive'
    | 'group'
    | 'strong'
    | 'legend'
    | 'section'
    | 'subtitle'
    | 'heading'
    | 'eyebrow'
    | 'title'
    | 'count'
    | 'description'
  /** 가운데 정렬 */
  center?: boolean
}>(), { as: 'span' })

defineSlots<{
  /** 표시할 문구 */
  default(): unknown
}>()
</script>

<template>
  <component :is="as" :class="['base-text--' + variant, { 'base-text--center': center }]"><slot /></component>
</template>

<style scoped>
.base-text--status {
  padding: var(--space-8) 0;
  text-align: center;
  color: var(--color-text-muted);
}

.base-text--feedback {
  text-align: center;
  color: var(--color-text-secondary);
}

.base-text--caption {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.base-text--note {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  text-align: center;
  line-height: var(--leading-normal);
}

.base-text--label {
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
  color: var(--color-text-muted);
}

.base-text--positive {
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
  color: var(--color-text-brand);
}

.base-text--group {
  font-size: var(--text-xs);
  font-weight: var(--weight-heavy);
  color: var(--color-text-secondary);
}

.base-text--strong {
  font-weight: var(--weight-bold);
}

.base-text--legend {
  font-weight: var(--weight-heavy);
}

/* 카드 안 섹션 제목 (마이·주문서 기준, SectionCard 제목도 같다) */
.base-text--section {
  font-size: var(--text-lg);
  font-weight: var(--weight-heavy);
}

/* 쇼핑 화면 섹션 머리(SectionHeading)의 제목 위 초록 라벨. 큰 제목은 title */
.base-text--subtitle {
  font-size: var(--text-lg);
  font-weight: var(--weight-black);
}

.base-text--heading {
  font-size: var(--text-2xl);
  font-weight: var(--weight-black);
}

.base-text--eyebrow {
  font-size: var(--text-xs);
  font-weight: var(--weight-heavy);
  color: var(--color-text-brand);
}

.base-text--title {
  font-size: var(--text-heading);
  font-weight: var(--weight-black);
}

.base-text--count {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.base-text--description {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.base-text--center { text-align: center; }
</style>
