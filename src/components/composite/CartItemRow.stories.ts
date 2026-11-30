import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import CartItemRow from './CartItemRow.vue'
import { cartItems } from '@/mocks/data'

/**
 * 장바구니 한 행: [선택 체크] [썸네일] 상품명 ×  /  [수량 − +]  가격(할인이면 정가 취소선 위).
 * 품절·판매 중지(item.soldOut)면 체크·수량을 막고 회색으로, "품절 · 주문에서 빠져요"를 보여 준다.
 *
 * 가격은 장바구니 조회 때마다 상품 쪽 최신 값이다 (주문은 생성 시점 스냅샷).
 * 수량을 바꾸면 update:quantity로 "최종 수량"을 보낸다 → 화면이 PATCH /api/cart/items/{id} {quantity}.
 */
const meta = {
  title: 'Composite/CartItemRow',
  component: CartItemRow,
  args: { item: cartItems[0]! },
  render: (args) => ({
    components: { CartItemRow },
    setup: () => {
      const item = ref({ ...args.item })
      const onQty = (q: number) => {
        item.value = { ...item.value, quantity: q, lineAmount: item.value.product.salePrice * q }
      }
      return { item, onQty, selected: ref(true) }
    },
    template: '<CartItemRow :item="item" v-model:selected="selected" @update:quantity="onQty" />',
  }),
} satisfies Meta<typeof CartItemRow>

export default meta
type Story = StoryObj<typeof meta>

/** 할인 상품: 정가 취소선 */
export const Discounted: Story = {}
/** 할인 없음: 판매가만 */
export const Regular: Story = { args: { item: cartItems[2]! } }
/** 품절: 선택·수량 불가 */
export const SoldOut: Story = { args: { item: cartItems[3]! } }
