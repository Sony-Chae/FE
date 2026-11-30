<script setup lang="ts">
/**
 * 홈 상단의 타임세일 배너 (검정 카드 + 빨간 원 장식 + 노란 태그 + 카운트다운 칩).
 * 카드 전체가 타임세일 화면으로 가는 링크다.
 */
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import BaseBadge from '@/components/base/BaseBadge.vue'
import CountdownTimer from './CountdownTimer.vue'

defineProps<{
  /** 노란 태그 문구 (예: "오늘 20:00 타임세일") */
  tag: string
  /** 오픈 시각 */
  until: string
  serverTime?: string
  to: RouteLocationRaw
}>()

defineSlots<{
  /** 큰 제목. <em>으로 감싼 부분은 노란색 강조 */
  default(): unknown
}>()
</script>

<template>
  <RouterLink :to="to" class="sale-banner">
    <span class="sale-banner__deco" aria-hidden="true" />
    <BaseBadge tone="highlight" class="sale-banner__tag">{{ tag }}</BaseBadge>
    <span class="sale-banner__title"><slot /></span>
    <CountdownTimer :until="until" :server-time="serverTime" variant="chip" label="오픈까지" class="sale-banner__timer" />
  </RouterLink>
</template>

<style scoped>
.sale-banner {
  position: relative;
  overflow: hidden;
  min-height: 148px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px;
  border-radius: var(--radius-xl);
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
  text-decoration: none;
}

.sale-banner__deco {
  position: absolute;
  right: -30px;
  top: -30px;
  width: 170px;
  height: 170px;
  border-radius: 50%;
  background: var(--color-sale);
}

.sale-banner__tag,
.sale-banner__title,
.sale-banner__timer {
  position: relative;
}

.sale-banner__tag {
  font-size: var(--text-xs);
  font-weight: var(--weight-black);
}

.sale-banner__title {
  font-size: var(--text-3xl);
  font-weight: var(--weight-black);
  line-height: var(--leading-snug);
}

.sale-banner__title :deep(em) {
  font-style: normal;
  color: var(--color-highlight);
}
</style>
