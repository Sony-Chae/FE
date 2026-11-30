<script setup lang="ts">
/**
 * 주문 항목 한 행 (주문 상세): [썸네일] 상품명 / 수량 ····· 가격(할인이면 정가 취소선 위).
 * item은 주문 생성 시점 스냅샷이라 상품 가격이 나중에 바뀌어도 이 값은 그대로다.
 */
import type { OrderItem } from '@/types/domain'
import ProductThumb from './ProductThumb.vue'
import PriceTag from './PriceTag.vue'

defineProps<{
  item: OrderItem
}>()
</script>

<template>
  <div class="order-item">
    <ProductThumb :name="item.name" :tone="item.tone" :size="48" />
    <div class="order-item__text">
      <span class="order-item__name">{{ item.name }}</span>
      <span class="order-item__qty">{{ item.quantity }}개</span>
    </div>
    <PriceTag :price="item.lineAmount" :original="item.originalPrice * item.quantity" layout="stacked" size="sm" />
  </div>
</template>

<style scoped>
.order-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 10px 0;
}

.order-item + .order-item {
  border-top: 1px solid var(--color-border);
}

.order-item__text {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.order-item__name {
  font-weight: var(--weight-bold);
}

.order-item__qty {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
</style>
