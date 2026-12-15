import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import CartItemRow from './CartItemRow.vue'
import { cartItems } from '@/mocks/data'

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
/** 담은 수량보다 재고가 적음: 줄여야 주문할 수 있다 */
export const Insufficient: Story = { args: { item: { ...cartItems[0]!, quantity: 4, lineAmount: 32000, stockQuantity: 3, stockStatus: 'INSUFFICIENT' } } }
/** 10개 미만 */
export const LowStock: Story = { args: { item: { ...cartItems[0]!, stockQuantity: 3, stockStatus: 'LOW_STOCK' } } }
