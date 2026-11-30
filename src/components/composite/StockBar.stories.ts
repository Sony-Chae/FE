import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StockBar from './StockBar.vue'

/**
 * 남은 재고 진행 바. "37개 남았어요 · 300개 중 263개 판매".
 * remaining이 0이면 자동으로 매진 모양(회색 꽉 찬 바)으로 바뀐다.
 * SSE(/time-sales/{id}/live)로 remaining만 갱신하면 된다.
 */
const meta = {
  title: 'TimeSale/StockBar',
  component: StockBar,
  args: { remaining: 37, total: 300 },
} satisfies Meta<typeof StockBar>

export default meta
type Story = StoryObj<typeof meta>

export const Selling: Story = {}
export const SoldOut: Story = { args: { remaining: 0, caption: '오픈 3분 12초 만에' } }
