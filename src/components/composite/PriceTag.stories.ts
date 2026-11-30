import type { Meta, StoryObj } from '@storybook/vue3-vite'
import PriceTag from './PriceTag.vue'

/**
 * 할인율 + 판매가 + (선택) 정가 취소선. 가격이 나오는 곳은 항상 이 컴포넌트를 쓴다.
 * - layout=inline: [할인율 판매가 정가] 한 줄 (상품 카드·상세)
 * - layout=stacked: 정가 취소선 위 + 판매가 아래, 오른쪽 정렬 (장바구니·주문 항목 행)
 * original이 price와 같으면 할인이 없는 것으로 보고 취소선을 그리지 않는다.
 */
const meta = {
  title: 'Composite/PriceTag',
  component: PriceTag,
  args: { price: 8000, rate: 11, original: 9000, size: 'md', muted: false },
} satisfies Meta<typeof PriceTag>

export default meta
type Story = StoryObj<typeof meta>

export const List: Story = {}
export const Detail: Story = { args: { size: 'lg' } }
export const HomeCard: Story = { args: { size: 'sm', price: 8000, rate: 20, original: undefined } }
export const SoldOut: Story = { args: { size: 'lg', muted: true, original: undefined } }
export const Stacked: Story = { args: { size: 'sm', layout: 'stacked', price: 8000, original: 9000, rate: undefined } }
export const StackedNoDiscount: Story = { args: { size: 'sm', layout: 'stacked', price: 8000, original: 8000, rate: undefined } }
