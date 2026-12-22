<script setup lang="ts">
/**
 * 결과 화면 가운데 정렬 블록: 원형 아이콘 + 제목 + 설명.
 * tone: sale(실패·거절), brand(완료·안심), neutral(확인 중·만료처럼 아직 결론이 없거나 중립인 상태)
 * 충전 실패, 주문서 만료 시트 등 "무슨 일이 일어났는지" 알려 주는 곳에 쓴다.
 * 결제 결과는 celebrate로 크게 표시한다.
 */
import BaseIcon, { type IconName } from '@/components/base/BaseIcon.vue'

withDefaults(
  defineProps<{
    /** 상단을 녹색으로 채운 결제 결과 */
    celebrate?: boolean
    /** 오류·안내 내용을 크림색 카드로 구분 */
    panel?: boolean
    /** 목록 일부를 불러오지 못했을 때 작은 안내 카드 */
    compact?: boolean
    /** 404 등 짧은 상태 표식 */
    eyebrow?: string
    /** 결과 제목 */
    title: string
    /** 상태 아이콘 */
    icon?: IconName
    /** 일반 결과의 의미 색상 */
    tone?: 'sale' | 'brand' | 'neutral'
    /** 아이콘 원 크기(px) */
    size?: number
  }>(),
  { icon: 'alert', tone: 'sale', size: 96 },
)

defineSlots<{
  /** 설명 문단 */
  default?(): unknown
  /** 재조회·이동 행동. 결제 요청을 자동 재시도하지 않는다 */
  actions?(): unknown
}>()
</script>

<template>
  <section v-if="celebrate" class="success-hero">
    <div class="success-hero__check">
      <BaseIcon :name="icon" :size="42" :stroke-width="3" />
    </div>
    <h1 class="success-hero__title">{{ title }}</h1>
    <p class="success-hero__eta"><slot /></p>
  </section>
  <div v-else class="status-hero" :class="[`status-hero--${tone}`, { 'status-hero--panel': panel, 'status-hero--compact': compact }]">
    <div class="status-hero__icon" :style="{ width: `${compact ? 64 : size}px`, height: `${compact ? 64 : size}px` }">
      <BaseIcon :name="icon" :size="(compact ? 64 : size) * 0.45" :stroke-width="2.4" />
    </div>
    <span v-if="eyebrow" class="status-hero__eyebrow">{{ eyebrow }}</span>
    <h1 class="status-hero__title">{{ title }}</h1>
    <p v-if="$slots.default" class="status-hero__desc"><slot /></p>
    <div v-if="$slots.actions" class="status-hero__actions"><slot name="actions" /></div>
  </div>
</template>

<style scoped>
.status-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3-5);
  text-align: center;
}

.status-hero__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-round);
}

.status-hero--sale .status-hero__icon {
  background: var(--color-bg-sale-soft);
  color: var(--color-sale);
}

.status-hero--brand .status-hero__icon {
  background: var(--color-bg-brand-soft);
  color: var(--color-brand);
}

.status-hero--neutral .status-hero__icon {
  background: var(--color-bg-disabled);
  color: var(--color-text-muted);
}

.status-hero__title {
  line-height: var(--leading-snug);
  word-break: keep-all;
  font-size: var(--text-3xl);
  font-weight: var(--weight-black);
}

.status-hero__desc {
  max-width: 36ch;
  word-break: keep-all;
  overflow-wrap: anywhere;
  font-size: var(--text-md);
  line-height: 1.55;
  color: var(--color-text-secondary);
}

.status-hero--panel {
  padding: var(--space-8) var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  background: linear-gradient(155deg, var(--color-bg-cream), var(--color-bg-surface) 80%);
}

.status-hero__eyebrow {
  color: var(--color-text-brand-strong);
  font-size: var(--text-sm);
  font-weight: var(--weight-heavy);
  letter-spacing: 0.08em;
}

.status-hero__actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  width: min(100%, 320px);
  margin-top: var(--space-3);
}

.status-hero--compact {
  gap: var(--space-2);
  padding: var(--space-5) var(--space-4);
}

.status-hero--compact .status-hero__title {
  font-size: var(--text-heading);
}

.success-hero {
  height: 240px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  background: var(--color-bg-brand);
  color: var(--color-text-on-brand);
  text-align: center;
}

.success-hero__check {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-round);
  background: var(--color-highlight);
  color: var(--color-text-primary);
}

.success-hero__title {
  font-family: var(--font-display);
  font-weight: var(--weight-black);
  font-size: var(--text-display-md);
}

.success-hero__eta {
  font-size: var(--text-body-lg);
  font-weight: var(--weight-bold);
}
</style>
