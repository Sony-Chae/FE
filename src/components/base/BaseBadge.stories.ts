import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseBadge from './BaseBadge.vue'

/**
 * 짧은 상태·라벨 표시. (예: "오늘 20:00 타임세일", "방금", "기본", "결제 완료", "LIVE")
 * 숫자 카운트 뱃지(장바구니 개수)는 count 를 쓴다.
 */
const meta = {
  title: 'Base/BaseBadge',
  component: BaseBadge,
  args: { tone: 'brand', shape: 'square', dot: false },
  render: (args) => ({
    components: { BaseBadge },
    setup: () => ({ args }),
    template: '<BaseBadge v-bind="args">기본</BaseBadge>',
  }),
} satisfies Meta<typeof BaseBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Live: Story = {
  args: { tone: 'sale', shape: 'pill', dot: true },
  render: (args) => ({ components: { BaseBadge }, setup: () => ({ args }), template: '<BaseBadge v-bind="args">LIVE</BaseBadge>' }),
}
export const SaleTag: Story = {
  args: { tone: 'highlight' },
  render: (args) => ({ components: { BaseBadge }, setup: () => ({ args }), template: '<BaseBadge v-bind="args">오늘 20:00 타임세일</BaseBadge>' }),
}

/** 주문 상태 뱃지 (OrderCard가 내부에서 쓰는 조합) */
export const OrderStatuses: Story = {
  render: () => ({
    components: { BaseBadge },
    template: `<div style="display:flex;gap:6px;flex-wrap:wrap">
      <BaseBadge tone="brand-soft" shape="square">결제 완료</BaseBadge>
      <BaseBadge tone="sale-soft" shape="pill">결제 실패</BaseBadge>
      <BaseBadge tone="neutral" shape="square">주문서 만료</BaseBadge>
      <BaseBadge tone="neutral" shape="square">주문 취소</BaseBadge>
    </div>`,
  }),
}
