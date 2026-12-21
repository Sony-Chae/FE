<script setup lang="ts">
/**
 * C1 장바구니 / C2 비어 있음 (로그인 필요)
 * API: GET /api/cart, PATCH·DELETE /api/cart/items/{id} — 모두 stores/cart.ts를 거친다
 * 규칙
 * - 담을 때·주문서 만들 때 재고는 확인만, 차감은 결제 시점 (ADR-006)
 * - 품절은 따로 묶고, 품절·재고 부족은 선택 불가에 합계에서 제외
 * - 배송비·쿠폰은 주문서에서 계산
 * 주문하기 → POST /api/orders 로 주문서를 만들고 그 orderId의 주문서로 간다.
 */
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { createOrder } from '@/api/orders'
import { rememberCartItems } from '@/utils/orderCartItems'
import { toApiError } from '@/api/http'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomCTA from '@/components/layout/BottomCTA.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import CartItemRow from '@/components/composite/CartItemRow.vue'
import CartSubgroup from '@/components/composite/CartSubgroup.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import { useCartStore } from '@/stores/cart'
import type { CartItem } from '@/types/domain'
import { won } from '@/utils/format'
import { useNotificationStore } from '@/stores/notifications'

const notifications = useNotificationStore()

const router = useRouter()
const route = useRoute()
const cart = useCartStore()
// 담은 뒤 가격·재고가 바뀌었을 수 있어 열 때마다 다시 불러온다
onMounted(cart.load)

/** 선택을 푼 항목. 새로 담긴 항목은 선택된 채로 시작한다 */
const unselected = ref<Record<number, boolean>>({})
const orderable = (i: CartItem) => i.stockStatus !== 'SOLD_OUT' && i.stockStatus !== 'INSUFFICIENT'

const available = computed(() => cart.items.filter((i) => i.stockStatus !== 'SOLD_OUT'))

/**
 * 채소니(AI 장보기)가 담은 상품은 "채소니가 담은 장바구니" 영역 하나에 두고 아래에 직접 담은 상품을 둔다 (2026-12-21).
 * 영역 안은 요리마다 나누고, 여러 요리가 같이 쓰는 상품은 "부대찌개·된장찌개 공통" 묶음으로 따로 뺀다 (수량은 하나).
 * 묶음 순서는 장바구니 순서(최근 담은 것 먼저)를 따른다. 주문은 영역과 상관없이 고른 것을 하나로 센다
 */
const aiGroups = computed(() => {
  const groups = new Map<string, { key: string; label: string; items: CartItem[] }>()
  for (const i of available.value) {
    if (!i.aiCartMenus.length) continue
    const key = i.aiCartMenus.map((m) => m.draftMenuId).join(',')
    const names = [...new Set(i.aiCartMenus.map((m) => m.menuName))].join('·')
    const label = i.aiCartMenus.length > 1 ? `${names} 공통` : names
    const group = groups.get(key) ?? { key, label, items: [] }
    group.items.push(i)
    groups.set(key, group)
  }
  // 요리 하나짜리 묶음을 먼저, 공통 묶음은 뒤에
  return [...groups.values()].sort((a, b) => Number(a.key.includes(',')) - Number(b.key.includes(',')))
})
const ownItems = computed(() => available.value.filter((i) => !i.aiCartMenus.length))
const soldOut = computed(() => cart.items.filter((i) => i.stockStatus === 'SOLD_OUT'))
const sellable = computed(() => available.value.filter(orderable))
const picked = computed(() => sellable.value.filter((i) => !unselected.value[i.cartItemId]))
const allSelected = computed({
  get: () => sellable.value.length > 0 && picked.value.length === sellable.value.length,
  set: (v: boolean) => sellable.value.forEach((i) => (unselected.value[i.cartItemId] = !v)),
})

/**
 * 합계 — 화면 표시용. 서버가 주는 합계는 "전체 기준"이라,
 * 선택을 바꿀 때마다 API를 부르지 않도록 선택한 행의 lineAmount로 다시 더한다.
 * 실제 결제 금액은 주문 생성 응답(서버 계산)이 기준이다.
 */
const originalTotal = computed(() => picked.value.reduce((s, i) => s + i.product.originalPrice * i.quantity, 0))
const total = computed(() => picked.value.reduce((s, i) => s + i.lineAmount, 0))
const discount = computed(() => originalTotal.value - total.value)

/** 채소니 영역 펼침: AI 장보기에서 넘어왔을 때(?from=ai-cart)만 펼쳐 두고 그 밖에는 접어 둔다. 접어도 선택은 그대로다 */
const aiOpen = ref(route.query.from === 'ai-cart')

/** 채소니 영역만 전체 선택 (영역 안에서 주문할 수 있는 것만) */
const aiSellable = computed(() => sellable.value.filter((i) => i.aiCartMenus.length))
const aiPicked = computed(() => aiSellable.value.filter((i) => !unselected.value[i.cartItemId]))
const aiAllSelected = computed({
  get: () => aiSellable.value.length > 0 && aiPicked.value.length === aiSellable.value.length,
  set: (v: boolean) => aiSellable.value.forEach((i) => (unselected.value[i.cartItemId] = !v)),
})

const removeSelected = () => cart.remove(picked.value.map((i) => i.cartItemId))

/**
 * 고른 항목으로 주문서를 만든다. **장바구니를 비우지는 않는다** — 서버가 보낸 상품만 담아 주문서를 만들고,
 * 결제가 끝나야 의미가 생긴다. 품절처럼 담을 수 없는 항목은 선택에서 이미 빠져 있다.
 */
const ordering = ref(false)
const orderError = ref('')
const order = async () => {
  if (!picked.value.length) return
  ordering.value = true
  orderError.value = ''
  try {
    const created = await createOrder(picked.value.map((i) => ({ productId: i.product.id, quantity: i.quantity })))
    // 결제가 끝나면 이 행들을 치운다. 상품으로 추측하지 않고 고른 행 그대로 들고 간다
    rememberCartItems(created.orderId, picked.value.map((i) => i.cartItemId))
    router.push(`/orders/${created.orderId}/checkout`)
  } catch (e) {
    orderError.value = toApiError(e).message
  } finally {
    ordering.value = false
  }
}
</script>

<template>
  <PageLayout>
    <template #header>
      <AppHeader title="장바구니" show-notice :notice-count="notifications.unread" @notice-click="router.push('/notifications')">
        <div v-if="cart.items.length" class="cart__bar">
          <label class="cart__all">
            <input v-model="allSelected" type="checkbox" class="cart__check" />
            전체 선택 {{ picked.length }}/{{ sellable.length }}
          </label>
          <button type="button" class="cart__delete" :disabled="!picked.length" @click="removeSelected">선택 삭제</button>
        </div>
      </AppHeader>
    </template>

    <template v-if="cart.error">
      <NoticeBanner dot>{{ cart.error }}</NoticeBanner>
      <BaseButton v-if="!cart.loaded" variant="outline" size="md" block @click="cart.load">다시 시도</BaseButton>
    </template>
    <p v-else-if="!cart.loaded" class="cart__loading" role="status">불러오는 중…</p>

    <template v-if="cart.items.length">
      <SectionCard v-if="aiGroups.length" v-model:open="aiOpen" title="채소니가 담은 장바구니" tone="brand-soft" collapsible class="cart__list">
        <template #action>
          <label v-if="aiSellable.length" class="cart__all cart__all--sm">
            <input v-model="aiAllSelected" type="checkbox" class="cart__check" />
            전체 선택 {{ aiPicked.length }}/{{ aiSellable.length }}
          </label>
        </template>
        <CartSubgroup v-for="g in aiGroups" :key="g.key" :label="g.label" :count="g.items.length">
          <CartItemRow
            v-for="i in g.items"
            :key="i.cartItemId"
            :selected="!unselected[i.cartItemId]"
            :item="i"
            @update:selected="(v) => (unselected[i.cartItemId] = !v)"
            @update:quantity="(q) => cart.setQuantity(i.cartItemId, q)"
            @remove="cart.remove([i.cartItemId])"
          />
        </CartSubgroup>
      </SectionCard>

      <SectionCard v-if="ownItems.length" :title="aiGroups.length ? '직접 담은 상품' : undefined" class="cart__list">
        <CartItemRow
          v-for="i in ownItems"
          :key="i.cartItemId"
          :selected="!unselected[i.cartItemId]"
          :item="i"
          @update:selected="(v) => (unselected[i.cartItemId] = !v)"
          @update:quantity="(q) => cart.setQuantity(i.cartItemId, q)"
          @remove="cart.remove([i.cartItemId])"
        />
      </SectionCard>

      <SectionCard v-if="soldOut.length" :title="`품절 ${soldOut.length}`">
        <CartItemRow v-for="i in soldOut" :key="i.cartItemId" :item="i" @remove="cart.remove([i.cartItemId])" />
      </SectionCard>

      <SectionCard>
        <SummaryRow label="상품 금액" :value="won(originalTotal)" />
        <SummaryRow v-if="discount" label="상품 할인" :value="`−${won(discount)}`" emphasis="discount" />
        <SummaryRow label="합계" :value="won(total)" emphasis="total" />
        <p class="cart__hint">배송비와 쿠폰 할인은 주문서에서 확인할 수 있어요</p>
      </SectionCard>
    </template>

    <div v-else-if="cart.loaded" class="cart__empty">
      <StatusHero title="장바구니가 비어 있어요" icon="cart" tone="brand" :size="88">
        상품 상세에서 담기를 누르면 여기에 모여요
      </StatusHero>
      <BaseButton size="md" to="/">상품 보러 가기</BaseButton>
    </div>

    <template v-if="cart.items.length" #footer>
      <BottomCTA>
        <NoticeBanner v-if="orderError" dot>{{ orderError }}</NoticeBanner>
      <BaseButton block :disabled="!picked.length || ordering" @click="order">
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

.cart__all--sm {
  font-size: var(--text-sm);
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

.cart__loading {
  padding: var(--space-8) 0;
  text-align: center;
  color: var(--color-text-muted);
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
