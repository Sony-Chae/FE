<script setup lang="ts">
/**
 * AI 장보기 장바구니의 담긴 상품 한 줄: [썸네일] 이름 / 용량 · 수량 / 대신하는 재료 ····· 가격 [↻] [✕].
 * 이름·사진·가격 쪽을 누르면 상품 상세(/products/{id})로 간다. editable 이면 오른쪽에
 * ↻(다른 상품 → change, 화면이 후보 화면을 연다)와 ✕(빼기 → remove)가 붙는다.
 * loading 이면 상품 없이 회색 자리만 그린다 (상품을 찾는 동안).
 * 데이터: 초안 응답(POST·GET·PATCH /api/ai-cart/drafts)의 menus[].items[].
 *
 * 대신하는 재료 한 줄과 표시(배지)는 여기 한 곳에서만 정한다 (ai-cart-plan.md 2절):
 * - 재료 한 줄: 재료 하나면 "김치", 둘이면 "햄·소시지 대신", 셋 이상이면 "양파·고춧가루 외 2개 대신"
 * - 완제품(READY_MEAL) → "완제품"
 * - 애매(AMBIGUOUS)이고 재료 하나짜리가 아니면 → "비슷한 요리 · {originalDish}"
 * - 사용자가 고른 상품(pinned) → "내가 고름"
 * - 대표·맞음은 정상이라 표시하지 않는다
 */
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import type { DraftItemResponse } from '@/types/domain'
import BaseBadge from '@/components/base/BaseBadge.vue'
import BaseIcon from '@/components/base/BaseIcon.vue'
import ProductThumb from './ProductThumb.vue'
import PriceTag from './PriceTag.vue'

const props = withDefaults(
  defineProps<{
    /** 담긴 상품. loading 이면 비워 둔다 */
    item?: DraftItemResponse
    /** 이 상품이 대신하는 재료 이름 (item.slotIds → 재료 이름) */
    covers?: string[]
    /** ↻(다른 상품)·✕(빼기)를 보여 줄지. 보기만 하는 곳은 false */
    editable?: boolean
    /** 이름·사진을 눌러 상품 상세로 갈지 */
    linked?: boolean
    /** 바꾸는 중이라 ↻·✕를 막을 때 */
    disabled?: boolean
    /** 상품을 찾는 중: 회색 자리(스켈레톤)만 그린다 */
    loading?: boolean
  }>(),
  { item: undefined, covers: () => [], editable: false, linked: true, disabled: false, loading: false },
)

defineEmits<{
  /** ↻ 눌림 → 다른 상품 (후보 화면) */
  change: []
  /** ✕ 눌림 → 이 상품 빼기 */
  remove: []
}>()

const coversLine = computed(() => {
  const c = props.covers
  if (!c.length) return ''
  if (c.length === 1) return c[0]
  if (c.length === 2) return `${c.join('·')} 대신`
  return `${c.slice(0, 2).join('·')} 외 ${c.length - 2}개 대신`
})
const similarDish = computed(() => props.item?.grade === 'AMBIGUOUS' && props.item.kind !== 'SINGLE')
</script>

<template>
  <div v-if="loading || !item" class="draft-item draft-item--loading" aria-hidden="true">
    <span class="draft-item__bone draft-item__bone--thumb" />
    <span class="draft-item__text">
      <span class="draft-item__bone draft-item__bone--name" />
      <span class="draft-item__bone draft-item__bone--meta" />
    </span>
    <span class="draft-item__bone draft-item__bone--price" />
  </div>
  <div v-else class="draft-item">
    <component
      :is="linked ? RouterLink : 'div'"
      :to="linked ? `/products/${item.productId}` : undefined"
      class="draft-item__main"
      :class="{ 'draft-item__main--linked': linked }"
      :aria-label="linked ? `${item.name} 상품 상세` : undefined"
    >
      <ProductThumb :name="item.name" :src="item.imageUrl ?? undefined" :size="56" />
      <span class="draft-item__text">
        <span class="draft-item__name">{{ item.name }}</span>
        <span class="draft-item__meta">{{ [item.capacity, `${item.quantity}개`, item.kcalPer100 != null ? `100g당 ${item.kcalPer100}kcal` : null].filter(Boolean).join(' · ') }}</span>
        <span v-if="coversLine" class="draft-item__covers">{{ coversLine }}</span>
        <span v-if="item.kind === 'READY_MEAL' || similarDish || item.pinned" class="draft-item__badges">
          <BaseBadge v-if="item.pinned" tone="brand">내가 고름</BaseBadge>
          <BaseBadge v-if="item.kind === 'READY_MEAL'" tone="info-soft">완제품</BaseBadge>
          <BaseBadge v-if="similarDish" tone="neutral">비슷한 요리{{ item.originalDish ? ` · ${item.originalDish}` : '' }}</BaseBadge>
        </span>
      </span>
      <PriceTag
        class="draft-item__price"
        :price="item.salePrice * item.quantity"
        :original="item.price * item.quantity"
        :rate="item.discountRate ?? undefined"
        layout="stacked"
        size="sm"
      />
    </component>
    <span v-if="editable" class="draft-item__actions">
      <button type="button" class="draft-item__icon-btn" :disabled="disabled" :aria-label="`${item.name} 다른 상품 보기`" @click="$emit('change')">
        <BaseIcon name="refresh" :size="18" />
      </button>
      <button type="button" class="draft-item__icon-btn" :disabled="disabled" :aria-label="`${item.name} 빼기`" @click="$emit('remove')">
        <BaseIcon name="close" :size="18" />
      </button>
    </span>
  </div>
</template>

<style scoped>
.draft-item {
  width: 100%;
  min-height: var(--size-touch);
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-3) 0;
}

.draft-item + .draft-item {
  border-top: 1px solid var(--color-border);
}

.draft-item__main {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: inherit;
  text-decoration: none;
}

.draft-item__main--linked:active {
  background: var(--color-bg-app);
}

.draft-item__actions {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
}

.draft-item__icon-btn {
  width: var(--size-touch);
  height: var(--size-touch);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text-muted);
  cursor: pointer;
}

.draft-item__icon-btn:active {
  background: var(--color-bg-app);
}

.draft-item__icon-btn:disabled {
  cursor: default;
  opacity: 0.4;
}

.draft-item__text {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-half);
}

.draft-item__name {
  font-weight: var(--weight-bold);
}

.draft-item__meta {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.draft-item__covers {
  font-size: var(--text-xs);
  color: var(--color-text-brand);
}

.draft-item__badges {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  margin-top: var(--space-half);
}

.draft-item__price {
  flex: 0 0 auto;
  white-space: nowrap;
}

.draft-item__bone {
  display: block;
  border-radius: var(--radius-sm);
  background: var(--color-bg-skeleton);
  animation: draft-item-pulse 1.2s ease-in-out infinite;
}

.draft-item__bone--thumb {
  flex: 0 0 auto;
  width: 56px;
  height: 56px;
  border-radius: var(--radius-md);
}

.draft-item__bone--name {
  width: 70%;
  height: 16px;
}

.draft-item__bone--meta {
  width: 40%;
  height: 12px;
}

.draft-item__bone--price {
  flex: 0 0 auto;
  width: 56px;
  height: 16px;
}

@keyframes draft-item-pulse {
  50% {
    opacity: 0.4;
  }
}

@media (prefers-reduced-motion: reduce) {
  .draft-item__bone {
    animation: none;
  }
}
</style>
