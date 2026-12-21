<script setup lang="ts">
/**
 * 알레르기 검사할 장바구니 상품 고르기: [전체 선택] + 상품마다 체크 줄 + [전부 검사하기 / N개 검사하기].
 * AI 장보기의 "내 장바구니 검사하기" 답 아래에 둔다. 처음엔 전부 골라져 있다.
 * 데이터: 장바구니 조회(GET /api/cart)의 items. 고른 cartItemId 를 check 로 알린다 → 화면이 GET /api/ai-cart/cart-check 를 부른다.
 */
import { computed, ref, watch } from 'vue'
import type { CartItem } from '@/types/domain'
import BaseButton from '@/components/base/BaseButton.vue'
import ProductThumb from './ProductThumb.vue'

const props = withDefaults(
  defineProps<{
    /** 장바구니 상품 */
    items: CartItem[]
    /** 검사하는 중이라 막을 때 */
    disabled?: boolean
  }>(),
  { disabled: false },
)

defineEmits<{
  /** [검사하기] — 고른 장바구니 상품 id */
  check: [cartItemIds: number[]]
}>()

const picked = ref<number[]>(props.items.map((i) => i.cartItemId))
// 장바구니에서 빠진 상품은 고른 목록에서도 뺀다
watch(
  () => props.items,
  (items) => (picked.value = picked.value.filter((id) => items.some((i) => i.cartItemId === id))),
)

const all = computed({
  get: () => picked.value.length === props.items.length,
  set: (on: boolean) => (picked.value = on ? props.items.map((i) => i.cartItemId) : []),
})
</script>

<template>
  <div class="cart-check">
    <label class="cart-check__row cart-check__row--all">
      <input v-model="all" type="checkbox" class="cart-check__box" :disabled="disabled" />
      <span class="cart-check__name">전체 선택</span>
      <span class="cart-check__count tabular">{{ picked.length }}/{{ items.length }}</span>
    </label>
    <ul class="cart-check__list">
      <li v-for="item in items" :key="item.cartItemId">
        <label class="cart-check__row">
          <input v-model="picked" type="checkbox" class="cart-check__box" :value="item.cartItemId" :disabled="disabled" />
          <ProductThumb :name="item.product.name" :tone="item.product.tone" :src="item.product.imageUrl" :size="36" />
          <span class="cart-check__name">{{ item.product.name }}</span>
        </label>
      </li>
    </ul>
    <BaseButton size="md" block :disabled="disabled || !picked.length" @click="$emit('check', picked)">
      {{ all ? '전부 검사하기' : `${picked.length}개 검사하기` }}
    </BaseButton>
  </div>
</template>

<style scoped>
.cart-check {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
}

.cart-check__list {
  margin: 0;
  padding: 0;
  list-style: none;
  max-height: 264px;
  overflow-y: auto;
}

.cart-check__row {
  min-height: var(--size-touch);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: var(--text-sm);
  cursor: pointer;
}

.cart-check__row--all {
  border-bottom: 1px solid var(--color-border);
  font-weight: var(--weight-bold);
}

.cart-check__box {
  flex: 0 0 auto;
  width: 20px;
  height: 20px;
  margin: 0;
  accent-color: var(--color-brand);
}

.cart-check__name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cart-check__count {
  flex: 0 0 auto;
  color: var(--color-text-muted);
  font-weight: var(--weight-regular);
}
</style>
