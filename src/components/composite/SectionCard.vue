<script setup lang="ts">
/**
 * 흰 둥근 카드 섹션. 주문서·주문 상세·결제 완료의 블록 단위.
 * title을 주면 15px 굵은 제목이 붙고, action 슬롯에는 "변경" 같은 링크를 둔다.
 * tone=brand-soft는 쿠폰 적용됨, inverse는 동네 순위 같은 강조 블록, danger는 "준비하지 못했어요" 같은 실패 안내(흰 바탕 + 빨간 테두리).
 */
withDefaults(
  defineProps<{
    title?: string
    /** 배경. danger=흰 바탕 + 연한 빨간 테두리 (실패 안내) */
    tone?: 'surface' | 'brand-soft' | 'inverse' | 'danger'
    /** 본문 방향. row는 [내용 | 액션] 가로 배치 */
    direction?: 'column' | 'row'
  }>(),
  { tone: 'surface', direction: 'column' },
)

defineSlots<{
  default(): unknown
  /** 오른쪽 링크/버튼 (direction=row일 때 오른쪽, column일 때 제목 옆) */
  action?(): unknown
}>()
</script>

<template>
  <section class="section-card" :class="[`section-card--${tone}`, `section-card--${direction}`]">
    <div v-if="title" class="section-card__head">
      <h2 class="section-card__title">{{ title }}</h2>
      <slot v-if="direction === 'column'" name="action" />
    </div>
    <div class="section-card__body"><slot /></div>
    <div v-if="direction === 'row' && $slots.action" class="section-card__action"><slot name="action" /></div>
  </section>
</template>

<style scoped>
.section-card {
  display: flex;
  gap: 10px;
  padding: 14px var(--space-4);
  border-radius: var(--radius-lg);
}

.section-card--column {
  flex-direction: column;
}

.section-card--row {
  align-items: center;
  justify-content: space-between;
}

.section-card--surface { background: var(--color-bg-surface); }
.section-card--brand-soft { background: var(--color-bg-brand-soft); }

.section-card--danger {
  background: var(--color-bg-surface);
  border: 1px solid var(--color-border-danger);
}

.section-card--inverse {
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
}

.section-card__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-card__title {
  font-size: var(--text-lg);
  font-weight: var(--weight-heavy);
}

.section-card__body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.section-card--row .section-card__body {
  gap: 3px;
}

.section-card__action {
  flex: 0 0 auto;
}
</style>
