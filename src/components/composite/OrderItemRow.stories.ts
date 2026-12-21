import type { Meta, StoryObj } from '@storybook/vue3-vite'
import OrderItemRow from './OrderItemRow.vue'
import { paidOrder } from '@/mocks/data'

/**
 * 주문 항목 한 행 (주문 상세): [썸네일] 상품명 / 수량 ····· 가격(할인이면 정가 취소선 위).
 * item은 주문 생성 시점 스냅샷이라 상품 가격이 나중에 바뀌어도 이 값은 그대로다. 사진은 item.imageUrl (현재 상품 사진).
 */
const meta = {
  title: 'Composite/OrderItemRow',
  component: OrderItemRow,
  args: { item: paidOrder.items[0]! },
} satisfies Meta<typeof OrderItemRow>

export default meta
type Story = StoryObj<typeof meta>

export const Discounted: Story = {}
export const Regular: Story = { args: { item: paidOrder.items[2]! } }
