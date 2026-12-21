import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CartCheckPicker from './CartCheckPicker.vue'
import { cartItems } from '@/mocks/data'

/**
 * 알레르기 검사할 장바구니 상품 고르기: [전체 선택] + 상품마다 체크 줄 + [전부 검사하기 / N개 검사하기].
 * AI 장보기의 "내 장바구니 검사하기" 답 아래에 둔다. 처음엔 전부 골라져 있다.
 * 데이터: 장바구니 조회(GET /api/cart)의 items. 고른 cartItemId 를 check 로 알린다 → 화면이 GET /api/ai-cart/cart-check 를 부른다.
 */
const meta = {
  title: 'Composite/CartCheckPicker',
  component: CartCheckPicker,
  args: { items: cartItems },
} satisfies Meta<typeof CartCheckPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
/** 검사하는 중 */
export const Disabled: Story = { args: { disabled: true } }
