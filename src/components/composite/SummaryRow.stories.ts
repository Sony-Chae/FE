import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SummaryRow from './SummaryRow.vue'

/**
 * "라벨 ····· 값" 한 줄. 결제 금액표, 실패 사유표 등에 쓴다.
 * emphasis:
 * - total: 위에 구분선 + 큰 굵은 값 (결제 금액)
 * - discount: 빨간 값 (쿠폰 할인 −5,000원)
 * - positive: 초록 굵은 값 (재고 돌려놨어요)
 * valueTone: 값 색만 바꾼다. total과 같이 쓰면 "부족한 금액(빨강)", "결제 후 잔액(초록)"
 */
const meta = {
  title: 'Composite/SummaryRow',
  component: SummaryRow,
  args: { label: '상품 금액', value: '27,000원', emphasis: 'default' },
  argTypes: { emphasis: { control: 'inline-radio', options: ['default', 'total', 'discount', 'positive', 'strong'] } },
} satisfies Meta<typeof SummaryRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Discount: Story = { args: { label: '쿠폰 할인', value: '−3,000원', emphasis: 'discount' } }
export const Total: Story = { args: { label: '결제 금액', value: '21,000원', emphasis: 'total' } }
export const Positive: Story = { args: { label: '충전', value: '+9,000원', emphasis: 'positive' } }
export const Shortfall: Story = { args: { label: '부족한 금액', value: '9,000원', emphasis: 'total', valueTone: 'sale' } }
export const AfterBalance: Story = { args: { label: '결제 후 잔액', value: '15,000원', emphasis: 'total', valueTone: 'brand' } }
