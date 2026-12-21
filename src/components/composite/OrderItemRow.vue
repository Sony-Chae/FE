<script setup lang="ts">
/**
 * 주문 항목 한 행: [썸네일] 상품명 / 수량 ····· 가격(할인이면 정가 취소선 위).
 * item은 주문 생성 시점 스냅샷이라 상품 가격이 나중에 바뀌어도 이 값은 그대로다. 사진은 item.imageUrl (현재 상품 사진).
 *
 * `couponDiscount` 를 주면 그 줄에 쿠폰 할인을 표시한다 — **쿠폰은 상품마다 붙는다.**
 * 여러 장을 쓰면 합계만 보여서는 어느 상품이 얼마 깎였는지 알 수 없다.
 */
import type { OrderItem } from '@/types/domain'
import ProductThumb from './ProductThumb.vue'
import PriceTag from './PriceTag.vue'

defineProps<{
  item: OrderItem
  /** 이 상품에 붙은 쿠폰 할인(원). 0이거나 없으면 표시하지 않는다 */
  couponDiscount?: number
}>()

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`
</script>

<template>
  <div class="order-item">
    <ProductThumb :name="item.name" :tone="item.tone" :src="item.imageUrl ?? undefined" :size="48" />
    <div class="order-item__text">
      <span class="order-item__name">{{ item.name }}</span>
      <span class="order-item__qty">
        {{ item.quantity }}개
        <span v-if="couponDiscount" class="order-item__coupon">쿠폰 −{{ won(couponDiscount) }}</span>
      </span>
    </div>
    <PriceTag :price="item.lineAmount" :original="item.originalPrice * item.quantity" layout="stacked" size="sm" />
  </div>
</template>

<style scoped>
.order-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2-5) 0;
}

.order-item__coupon {
  margin-left: var(--space-2);
  color: var(--color-brand);
  font-weight: var(--weight-medium);
}

.order-item + .order-item {
  border-top: 1px solid var(--color-border);
}

.order-item__text {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-half);
}

.order-item__name {
  font-weight: var(--weight-bold);
}

.order-item__qty {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
</style>
