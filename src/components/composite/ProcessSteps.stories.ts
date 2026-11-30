import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ProcessSteps from './ProcessSteps.vue'

/**
 * 세로 진행 단계 목록: ① 토스 결제 인증 완료 → ② 충전 승인·잔액 적립 진행 중 → ③ 주문 결제.
 * 서버가 여러 단계를 처리하는 동안 "지금 어디까지 됐는지"를 보여 준다 (충전 승인 처리 중 화면).
 * 주문 상세의 가로 배송 단계는 OrderStepper를 쓴다.
 */
const meta = {
  title: 'Composite/ProcessSteps',
  component: ProcessSteps,
  args: {
    steps: [
      { label: '토스 결제 인증', state: 'done' },
      { label: '충전 승인 · 잔액 적립', state: 'active' },
      { label: '주문 결제', state: 'pending' },
    ],
  },
} satisfies Meta<typeof ProcessSteps>

export default meta
type Story = StoryObj<typeof meta>

export const ChargeAndPay: Story = {}
export const AllDone: Story = {
  args: {
    steps: [
      { label: '토스 결제 인증', state: 'done' },
      { label: '충전 승인 · 잔액 적립', state: 'done' },
      { label: '주문 결제', state: 'done' },
    ],
  },
}
