<script setup lang="ts">
/**
 * 장바구니 한 행: [선택 체크] [썸네일] 상품명 ×  /  [수량 − +]  가격(할인이면 정가 취소선 위).
 * 재고 상태(item.stockStatus)별 모양
 * - SOLD_OUT: 체크·수량을 막고 회색으로, "품절 · 주문에서 빠져요"
 * - INSUFFICIENT: 담은 수량이 재고보다 많아 체크를 막는다. − 를 누르면 남은 재고로 맞춰진다
 * - LOW_STOCK: "N개 남음"
 *
 * 가격은 장바구니 조회 때마다 상품 쪽 최신 값이다 (주문은 생성 시점 스냅샷).
 * 수량을 바꾸면 update:quantity로 "최종 수량"을 보낸다 → 화면이 그 값으로 수량 변경을 요청한다.
 */
import { computed } from 'vue'
import type { CartItem } from '@/types/domain'
import BaseIcon from '@/components/base/BaseIcon.vue'
import QuantityStepper from '@/components/base/QuantityStepper.vue'
import ProductThumb from './ProductThumb.vue'
import PriceTag from './PriceTag.vue'

const props = defineProps<{
  /** 장바구니 항목 */
  item: CartItem
}>()

const emit = defineEmits<{
  /** 수량 변경 (최종 수량) */
  'update:quantity': [quantity: number]
  /** × 삭제 */
  remove: []
}>()

/** 주문에 넣을지 (품절·재고 부족이면 고를 수 없다) */
const selected = defineModel<boolean>('selected', { default: true })

const qty = computed({
  get: () => props.item.quantity,
  // 재고보다 많은 수량은 서버가 거절하므로 한 번에 남은 재고까지 줄인다
  set: (v: number) => emit('update:quantity', Math.min(v, props.item.stockQuantity)),
})
const soldOut = computed(() => props.item.stockStatus === 'SOLD_OUT')
const insufficient = computed(() => props.item.stockStatus === 'INSUFFICIENT')
</script>

<template>
  <div class="cart-row" :class="{ 'cart-row--soldout': soldOut }">
    <input
      v-if="!soldOut && !insufficient"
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
      :size="soldOut ? 48 : 64"
      :muted="soldOut"
    />
    <div class="cart-row__body">
      <div class="cart-row__top">
        <span class="cart-row__name">{{ item.product.name }}</span>
        <button type="button" class="cart-row__remove" :aria-label="`${item.product.name} 삭제`" @click="$emit('remove')">
          <BaseIcon name="close" :size="16" />
        </button>
      </div>
      <span v-if="soldOut" class="cart-row__soldout">품절 · 주문에서 빠져요</span>
      <div v-else class="cart-row__bottom">
        <QuantityStepper v-model="qty" :max="item.stockQuantity" :label="`${item.product.name} 수량`" />
        <PriceTag :price="item.lineAmount" :original="item.product.originalPrice * item.quantity" layout="stacked" size="sm" />
      </div>
      <span v-if="insufficient" class="cart-row__soldout">{{ item.stockQuantity }}개만 남았어요 · 수량을 줄여 주세요</span>
      <span v-else-if="item.stockStatus === 'LOW_STOCK'" class="cart-row__soldout">{{ item.stockQuantity }}개 남음</span>
    </div>
  </div>
</template>

<style scoped>
.cart-row {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-3-5) 0;
}

.cart-row--soldout {
  align-items: center;
  opacity: 0.6;
}

.cart-row__check {
  flex: 0 0 auto;
  width: 20px;
  height: 20px;
  margin: var(--space-half) 0 0;
  accent-color: var(--color-brand);
}

.cart-row__check--off {
  border: 2px solid var(--color-border-dashed);
  border-radius: var(--radius-tiny);
}

.cart-row__body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-1-5);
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
  margin: calc(-1 * var(--space-1)) calc(-1 * var(--space-1)) 0 0;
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
