import type { Meta, StoryObj } from '@storybook/vue3-vite'
import OrderStepper from './OrderStepper.vue'
import { orderSteps } from '@/mocks/data'

/**
 * 주문 진행 단계 (재고 예약 → 결제 완료 → 배송 준비 → 도착).
 * 완료된 단계 수로 연결선 진행률을 자동 계산한다. GET /orders/{id}의 상태 이력을 steps로 변환해 넘긴다.
 */
const meta = {
  title: 'Composite/OrderStepper',
  component: OrderStepper,
  args: { steps: orderSteps },
  globals: { backgrounds: { value: 'surface' } },
} satisfies Meta<typeof OrderStepper>

export default meta
type Story = StoryObj<typeof meta>

export const Paid: Story = {}
export const Delivered: Story = { args: { steps: orderSteps.map((s) => ({ ...s, done: true })) } }
