<script setup lang="ts">
/**
 * 장바구니 안의 작은 묶음 — "채소니가 담은 장바구니" 영역 안에서 메뉴(요리)마다, 또는 여러 요리가 같이 쓰는 상품("부대찌개·된장찌개 공통")을 나눈다.
 * 머리에 메뉴 이름과 상품 수, 본문은 슬롯(CartItemRow 들). 두 번째 묶음부터 위에 가는 선이 생긴다.
 */
defineProps<{
  /** 메뉴 이름 ("부대찌개") 또는 공통 묶음 이름 ("부대찌개·된장찌개 공통") */
  label: string
  /** 묶음 안 상품 수 */
  count: number
}>()

defineSlots<{
  /** 상품 줄 (CartItemRow) */
  default(): unknown
}>()
</script>

<template>
  <section class="cart-subgroup">
    <h3 class="cart-subgroup__head">
      <span class="cart-subgroup__label">{{ label }}</span>
      <span class="cart-subgroup__count tabular">{{ count }}개</span>
    </h3>
    <div class="cart-subgroup__body"><slot /></div>
  </section>
</template>

<style scoped>
.cart-subgroup {
  display: flex;
  flex-direction: column;
}

.cart-subgroup + .cart-subgroup {
  margin-top: var(--space-2);
  padding-top: var(--space-2);
  border-top: 1px solid var(--color-border);
}

.cart-subgroup__head {
  display: flex;
  align-items: baseline;
  gap: var(--space-2);
  padding: var(--space-1) 0;
}

.cart-subgroup__label {
  font-size: var(--text-md);
  font-weight: var(--weight-bold);
}

.cart-subgroup__count {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.cart-subgroup__body {
  display: flex;
  flex-direction: column;
}
</style>
