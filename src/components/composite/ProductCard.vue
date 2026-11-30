<script setup lang="ts">
/**
 * 상품 카드.
 * - vertical: 홈 "오늘만 이 가격" 가로 스크롤 카드 (썸네일 위, 텍스트 아래)
 * - horizontal: 타임세일 목록 행 (썸네일 왼쪽, 오른쪽에 action 슬롯 버튼)
 * `to`를 주면 카드 전체가 링크가 된다. horizontal + action 버튼을 같이 쓸 땐 to를 주지 않는다
 * (링크 안에 버튼을 넣으면 접근성 위반).
 */
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import type { Tone } from '@/types/domain'
import ProductThumb from './ProductThumb.vue'
import PriceTag from './PriceTag.vue'

withDefaults(
  defineProps<{
    layout?: 'vertical' | 'horizontal'
    name: string
    tone?: Tone
    imageUrl?: string
    price: number
    rate?: number
    original?: number
    /** 가격 아래 보조 정보 (예: "300개 한정 · 쿠폰 200장") */
    meta?: string
    to?: RouteLocationRaw
  }>(),
  { layout: 'horizontal', tone: 'neutral' },
)

defineSlots<{
  /** horizontal 오른쪽 버튼 영역 */
  action?(): unknown
}>()
</script>

<template>
  <component
    :is="to ? RouterLink : 'article'"
    :to="to"
    class="product-card"
    :class="`product-card--${layout}`"
  >
    <ProductThumb :name="name" :tone="tone" :src="imageUrl" :size="layout === 'vertical' ? 112 : 84" />
    <div class="product-card__body">
      <span class="product-card__name">{{ name }}</span>
      <PriceTag :price="price" :rate="rate" :original="original" :size="layout === 'vertical' ? 'sm' : 'md'" />
      <span v-if="meta" class="product-card__meta">{{ meta }}</span>
    </div>
    <div v-if="$slots.action" class="product-card__action"><slot name="action" /></div>
  </component>
</template>

<style scoped>
.product-card {
  display: flex;
  color: inherit;
  text-decoration: none;
}

.product-card--horizontal {
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
}

.product-card--vertical {
  flex: 0 0 112px;
  flex-direction: column;
  gap: var(--space-1);
}

.product-card__body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.product-card--horizontal .product-card__name {
  font-weight: var(--weight-heavy);
}

.product-card--vertical .product-card__name {
  font-size: var(--text-sm);
  line-height: 1.35;
}

.product-card__meta {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.product-card__action {
  flex: 0 0 auto;
}
</style>
