<script setup lang="ts">
/**
 * 장바구니 한 행: [선택 체크] [썸네일] 상품명 ×  /  [수량 − +]  가격(할인이면 정가 취소선 위).
 * 품절·판매 중지(item.soldOut)면 체크·수량을 막고 회색으로, "품절 · 주문에서 빠져요"를 보여 준다.
 *
 * 가격은 장바구니 조회 때마다 상품 쪽 최신 값이다 (주문은 생성 시점 스냅샷).
 * 수량을 바꾸면 update:quantity로 "최종 수량"을 보낸다 → 화면이 PATCH /api/cart/items/{id} {quantity}.
 */
import { computed } from 'vue'
import type { CartItem } from '@/types/domain'
import BaseIcon from '@/components/base/BaseIcon.vue'
import QuantityStepper from '@/components/base/QuantityStepper.vue'
import ProductThumb from './ProductThumb.vue'
import PriceTag from './PriceTag.vue'

const props = withDefaults(
  defineProps<{
    item: CartItem
    /** 수량 최대 (남은 재고 또는 1회 최대) */
    max?: number
  }>(),
  { max: 99 },
)

const emit = defineEmits<{
  /** 수량 변경 (최종 수량) */
  'update:quantity': [quantity: number]
  /** × 삭제 */
  remove: []
}>()

/** 주문에 넣을지 (품절이면 항상 false) */
const selected = defineModel<boolean>('selected', { default: true })

const qty = computed({
  get: () => props.item.quantity,
  set: (v: number) => emit('update:quantity', v),
})
const reasonLabel = computed(() => (props.item.reason === 'NOT_ON_SALE' ? '판매 중지' : '품절'))
</script>

<template>
  <div class="cart-row" :class="{ 'cart-row--soldout': item.soldOut }">
    <input
      v-if="!item.soldOut"
      v-model="selected"
      type="checkbox"
      class="cart-row__check"
      :aria-label="`${item.product.name} 선택`"
    />
    <span v-else class="cart-row__check cart-row__check--off" aria-hidden="true" />
    <ProductThumb
      :name="item.product.name"
      :tone="item.product.tone"
      :src="item.product.imageUrl"
      :size="item.soldOut ? 48 : 64"
      :muted="item.soldOut"
    />
    <div class="cart-row__body">
      <div class="cart-row__top">
        <span class="cart-row__name">{{ item.product.name }}</span>
        <button type="button" class="cart-row__remove" :aria-label="`${item.product.name} 삭제`" @click="$emit('remove')">
          <BaseIcon name="close" :size="16" />
        </button>
      </div>
      <span v-if="item.soldOut" class="cart-row__soldout">{{ reasonLabel }} · 주문에서 빠져요</span>
      <div v-else class="cart-row__bottom">
        <QuantityStepper v-model="qty" :max="max" :label="`${item.product.name} 수량`" />
        <PriceTag :price="item.lineAmount" :original="item.product.originalPrice * item.quantity" layout="stacked" size="sm" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.cart-row {
  display: flex;
  gap: var(--space-3);
  padding: 14px 0;
}

.cart-row--soldout {
  align-items: center;
  opacity: 0.6;
}

.cart-row__check {
  flex: 0 0 auto;
  width: 20px;
  height: 20px;
  margin: 2px 0 0;
  accent-color: var(--color-brand);
}

.cart-row__check--off {
  border: 2px solid var(--color-border-dashed);
  border-radius: 4px;
}

.cart-row__body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.cart-row__top {
  display: flex;
  justify-content: space-between;
  gap: var(--space-2);
}

.cart-row__name {
  font-weight: var(--weight-bold);
}

.cart-row__remove {
  flex: 0 0 auto;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: -4px -4px 0 0;
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  cursor: pointer;
}

.cart-row__soldout {
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
  color: var(--color-text-danger);
}

.cart-row__bottom {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}
</style>
