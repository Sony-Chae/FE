<script setup lang="ts">
/**
 * 흰 둥근 카드 섹션. 주문서·주문 상세·결제 완료·홈 피드의 블록 단위. 흰 페이지(PageLayout surface) 위에서는 구분선·그림자가 붙는다.
 * title을 주면 15px 굵은 제목이 붙고, action 슬롯에는 "변경" 같은 링크를 둔다.
 * heading=feed 면 쇼핑 화면 섹션 머리(SectionHeading: 초록 라벨 eyebrow + 큰 제목)를 쓴다.
 * collapsible을 주면 제목을 눌러 본문을 접고 편다 (v-model:open). 장바구니의 "채소니가 담은 장바구니"에 쓴다.
 * tone=brand-soft는 쿠폰 적용됨, inverse는 동네 순위 같은 강조 블록, danger는 "준비하지 못했어요" 같은 실패 안내(흰 바탕 + 빨간 테두리).
 */
import BaseIcon from '@/components/base/BaseIcon.vue'
import BaseText from '@/components/base/BaseText.vue'
import SectionHeading from '@/components/base/SectionHeading.vue'

withDefaults(
  defineProps<{
    title?: string
    /** 제목 모양. card=카드 안 작은 제목, feed=홈 피드 같은 쇼핑 섹션 머리 (collapsible 과 같이 쓰지 않는다) */
    heading?: 'card' | 'feed'
    /** heading=feed 일 때 제목 위 작은 초록 라벨 */
    eyebrow?: string
    /** 배경. surface=섹션 바탕, danger=흰 바탕 + 연한 빨간 테두리 (실패 안내) */
    tone?: 'surface' | 'brand-soft' | 'inverse' | 'danger'
    /** 본문 방향. row는 [내용 | 액션] 가로 배치 */
    direction?: 'column' | 'row'
    /** 제목을 눌러 본문을 접고 펼 수 있게 한다 (title 이 있어야 한다) */
    collapsible?: boolean
    /** 위에 구분선. 흰 페이지에서 섹션끼리 붙어 보일 때만 쓴다 (주문서) */
    divided?: boolean
  }>(),
  { heading: 'card', tone: 'surface', direction: 'column', collapsible: false, divided: false },
)

/** 펼쳐져 있는지 (collapsible 일 때만 쓴다) */
const open = defineModel<boolean>('open', { default: true })

defineSlots<{
  default(): unknown
  /** 오른쪽 링크/버튼 (direction=row일 때 오른쪽, column일 때 제목 옆) */
  action?(): unknown
}>()
</script>

<template>
  <section class="section-card" :class="[`section-card--${tone}`, `section-card--${direction}`, { 'section-card--divided': divided }]">
    <SectionHeading v-if="title && heading === 'feed'" :title="title" :eyebrow="eyebrow">
      <template v-if="direction === 'column' && $slots.action" #action><slot name="action" /></template>
    </SectionHeading>
    <div v-else-if="title" class="section-card__head">
      <BaseText as="h2" variant="section">
        <button v-if="collapsible" type="button" class="section-card__toggle" :aria-expanded="open" @click="open = !open">
          {{ title }}
          <BaseIcon name="back" :size="16" class="section-card__chevron" :class="{ 'section-card__chevron--open': open }" />
        </button>
        <template v-else>{{ title }}</template>
      </BaseText>
      <slot v-if="direction === 'column'" name="action" />
    </div>
    <div v-if="!collapsible || open" class="section-card__body"><slot /></div>
    <div v-if="direction === 'row' && $slots.action" class="section-card__action"><slot name="action" /></div>
  </section>
</template>

<style scoped>
.section-card {
  display: flex;
  gap: var(--space-2-5);
  padding: var(--space-3-5) var(--space-4);
  border-radius: var(--radius-lg);
}

.section-card--column {
  flex-direction: column;
}

.section-card--row {
  align-items: center;
  justify-content: space-between;
}

.section-card--divided {
  border-top: 1px solid var(--color-border);
  border-radius: 0;
}

.section-card--surface {
  padding-inline: var(--section-inset-x, var(--space-4));
  background: var(--color-bg-section);
}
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

.section-card__toggle {
  min-height: var(--size-touch);
  padding: 0;
  display: flex;
  align-items: center;
  gap: var(--space-1);
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

/* back(‹) 아이콘을 돌려 접힘 ⌄ · 펼침 ⌃ 로 쓴다 */
.section-card__chevron {
  transform: rotate(-90deg);
  transition: transform var(--duration-base) var(--ease-out);
}

.section-card__chevron--open {
  transform: rotate(90deg);
}

@media (prefers-reduced-motion: reduce) {
  .section-card__chevron {
    transition: none;
  }
}

.section-card__body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.section-card--row .section-card__body {
  gap: var(--space-tight);
}

.section-card__action {
  flex: 0 0 auto;
}
</style>
