import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CartSubgroup from './CartSubgroup.vue'
import CartItemRow from './CartItemRow.vue'
import SectionCard from './SectionCard.vue'
import { cartItems } from '@/mocks/data'

/**
 * 장바구니 안의 작은 묶음 — "채소니가 담은 장바구니" 영역 안에서 메뉴(요리)마다, 또는 여러 요리가 같이 쓰는 상품("부대찌개·된장찌개 공통")을 나눈다.
 * 머리에 메뉴 이름과 상품 수, 본문은 슬롯(CartItemRow 들). 두 번째 묶음부터 위에 가는 선이 생긴다.
 */
const meta = {
  title: 'Composite/CartSubgroup',
  component: CartSubgroup,
  args: { label: '부대찌개', count: 2 },
} satisfies Meta<typeof CartSubgroup>

export default meta
type Story = StoryObj<typeof meta>

/** 묶음 하나 */
export const Single: Story = {
  render: (args) => ({
    components: { CartSubgroup, CartItemRow },
    setup: () => ({ args, items: cartItems.slice(0, 2) }),
    template: `<CartSubgroup v-bind="args"><CartItemRow v-for="i in items" :key="i.cartItemId" :item="i" selected /></CartSubgroup>`,
  }),
}

/** 채소니 영역 안에 메뉴 둘 + 두 요리가 같이 쓰는 상품 (장바구니 화면과 같은 모양) */
export const InAiArea: Story = {
  render: () => ({
    components: { CartSubgroup, CartItemRow, SectionCard },
    setup: () => ({ first: cartItems.slice(0, 1), second: cartItems.slice(1, 2), common: cartItems.slice(2, 3) }),
    template: `<SectionCard title="채소니가 담은 장바구니" tone="brand-soft">
      <CartSubgroup label="부대찌개" :count="first.length"><CartItemRow v-for="i in first" :key="i.cartItemId" :item="i" selected /></CartSubgroup>
      <CartSubgroup label="된장찌개" :count="second.length"><CartItemRow v-for="i in second" :key="i.cartItemId" :item="i" selected /></CartSubgroup>
      <CartSubgroup label="부대찌개·된장찌개 공통" :count="common.length"><CartItemRow v-for="i in common" :key="i.cartItemId" :item="i" selected /></CartSubgroup>
    </SectionCard>`,
  }),
}
