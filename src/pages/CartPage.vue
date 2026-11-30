<script setup lang="ts">
/**
 * C1 장바구니 / C2 비어 있음 (나)
 * API
 * - GET /api/cart — 담은 상품 + soldOut + 합계. 가격은 조회 때마다 상품 쪽 최신 값 (주문은 스냅샷)
 * - PATCH /api/cart/items/{cartItemId} {quantity} — 최종 수량을 보냄 (연타해도 마지막 값으로 수렴)
 * - DELETE /api/cart/items {cartItemIds} — ×, 선택 삭제
 * - 주문하기 → POST /api/orders {items, cartItemIds} (Idempotency-Key) → 주문서
 * 규칙
 * - 담을 때·주문서 만들 때 재고는 확인만, 차감은 결제 시점 (ADR-006)
 * - 품절·판매 중지 상품은 따로 묶고 선택 불가, 합계에서 제외
 * - 쿠폰은 주문서에서 적용
 * - 결제가 끝나면 서버가 PAYMENT_COMPLETED 이벤트로 산 상품만 비움
 *
 * 목업: ?empty=1 이면 C2 빈 상태
 */
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomCTA from '@/components/layout/BottomCTA.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import CartItemRow from '@/components/composite/CartItemRow.vue'
import { cartItems, won } from '@/mocks/data'

const route = useRoute()
const router = useRouter()

const items = ref(route.query.empty ? [] : cartItems.map((i) => ({ ...i })))
const selected = ref<Record<number, boolean>>(Object.fromEntries(items.value.map((i) => [i.cartItemId, !i.soldOut])))

const sellable = computed(() => items.value.filter((i) => !i.soldOut))
const soldOut = computed(() => items.value.filter((i) => i.soldOut))
const picked = computed(() => sellable.value.filter((i) => selected.value[i.cartItemId]))
const allSelected = computed({
  get: () => sellable.value.length > 0 && picked.value.length === sellable.value.length,
  set: (v: boolean) => sellable.value.forEach((i) => (selected.value[i.cartItemId] = v)),
})

/**
 * 합계 — 화면 표시용. 서버 GET /api/cart의 summary는 "전체 기준"이라,
 * 선택을 바꿀 때마다 API를 부르지 않도록 선택한 행의 lineAmount로 다시 더한다.
 * 실제 결제 금액은 주문 생성 응답(서버 계산)이 기준이다.
 */
const originalTotal = computed(() => picked.value.reduce((s, i) => s + i.product.originalPrice * i.quantity, 0))
const total = computed(() => picked.value.reduce((s, i) => s + i.lineAmount, 0))
const discount = computed(() => originalTotal.value - total.value)

const setQty = (id: number, q: number) => {
  // TODO: await api.patch(API.cart.item(id), { quantity: q })
  const it = items.value.find((i) => i.cartItemId === id)
  if (it) {
    it.quantity = q
    it.lineAmount = it.product.salePrice * q
  }
}
const remove = (ids: number[]) => {
  // TODO: await api.delete(API.cart.items, { data: { cartItemIds: ids } })
  items.value = items.value.filter((i) => !ids.includes(i.cartItemId))
}
const removeSelected = () => remove(picked.value.map((i) => i.cartItemId))

const order = () => {
  // TODO: const { orderId } = (await api.post(API.orders.root,
  //   { items: picked.map(i => ({ productId: i.product.id, quantity: i.quantity })), cartItemIds: picked.map(i => i.cartItemId) },
  //   { headers: { 'Idempotency-Key': crypto.randomUUID() } })).data
  router.push('/orders/48213/checkout')
}
</script>

<template>
  <PageLayout>
    <template #header>
      <AppHeader title="장바구니">
        <div v-if="items.length" class="cart__bar">
          <label class="cart__all">
            <input v-model="allSelected" type="checkbox" class="cart__check" />
            전체 선택 {{ picked.length }}/{{ sellable.length }}
          </label>
          <button type="button" class="cart__delete" :disabled="!picked.length" @click="removeSelected">선택 삭제</button>
        </div>
      </AppHeader>
    </template>

    <template v-if="items.length">
      <SectionCard v-if="sellable.length" class="cart__list">
        <CartItemRow
          v-for="i in sellable"
          :key="i.cartItemId"
          v-model:selected="selected[i.cartItemId]"
          :item="i"
          @update:quantity="(q) => setQty(i.cartItemId, q)"
          @remove="remove([i.cartItemId])"
        />
      </SectionCard>

      <SectionCard v-if="soldOut.length" :title="`품절 ${soldOut.length}`">
        <CartItemRow v-for="i in soldOut" :key="i.cartItemId" :item="i" @remove="remove([i.cartItemId])" />
      </SectionCard>

      <SectionCard>
        <SummaryRow label="상품 금액" :value="won(originalTotal)" />
        <SummaryRow v-if="discount" label="상품 할인" :value="`−${won(discount)}`" emphasis="discount" />
        <SummaryRow label="배송비" value="0원" />
        <SummaryRow label="결제 예정 금액" :value="won(total)" emphasis="total" />
        <p class="cart__hint">쿠폰은 주문서에서 적용할 수 있어요</p>
      </SectionCard>
    </template>

    <div v-else class="cart__empty">
      <StatusHero title="장바구니가 비어 있어요" icon="cart" tone="brand" :size="88">
        상품 상세에서 담기를 누르면 여기에 모여요
      </StatusHero>
      <BaseButton size="md" to="/">상품 보러 가기</BaseButton>
    </div>

    <template v-if="items.length" #footer>
      <BottomCTA>
        <BaseButton block :disabled="!picked.length" @click="order">
          {{ won(total) }} · {{ picked.length }}개 주문하기
        </BaseButton>
      </BottomCTA>
    </template>
  </PageLayout>
</template>

<style scoped>
.cart__bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 var(--space-4);
}

.cart__all {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: var(--size-touch);
  font-weight: var(--weight-bold);
}

.cart__check {
  width: 20px;
  height: 20px;
  margin: 0;
  accent-color: var(--color-brand);
}

.cart__delete {
  min-height: var(--size-touch);
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  cursor: pointer;
}

.cart__list {
  padding-top: var(--space-1);
  padding-bottom: var(--space-1);
}

.cart__hint {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.cart__empty {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  padding-bottom: 80px;
}
</style>
