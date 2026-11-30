import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BottomCTA from './BottomCTA.vue'
import BaseButton from '../base/BaseButton.vue'

/**
 * 하단 고정 행동 영역. PageLayout의 footer 슬롯에 넣는다.
 * 안에 BaseButton을 1~2개 넣는다. (예: [수량] [지금 구매], [결제하기])
 * iPhone 홈 인디케이터 영역(safe-area)만큼 아래 여백을 자동으로 더한다.
 */
const meta = {
  title: 'Layout/BottomCTA',
  component: BottomCTA,
  parameters: { layout: 'fullscreen' },
  args: { direction: 'row' },
} satisfies Meta<typeof BottomCTA>

export default meta
type Story = StoryObj<typeof meta>

/** 버튼 하나 */
export const Single: Story = {
  render: (args) => ({
    components: { BottomCTA, BaseButton },
    setup: () => ({ args }),
    template: '<BottomCTA v-bind="args"><BaseButton block>19,900원 결제하기</BaseButton></BottomCTA>',
  }),
}

/** 수량 + 구매 (마지막 버튼이 남는 폭을 차지) */
export const QuantityAndBuy: Story = {
  render: (args) => ({
    components: { BottomCTA, BaseButton },
    setup: () => ({ args }),
    template: '<BottomCTA v-bind="args"><BaseButton variant="outline">1개</BaseButton><BaseButton variant="sale">지금 구매 · 19,900원</BaseButton></BottomCTA>',
  }),
}

/** 주 버튼 + 텍스트 링크 세로 */
export const Column: Story = {
  args: { direction: 'column' },
  render: (args) => ({
    components: { BottomCTA, BaseButton },
    setup: () => ({ args }),
    template: '<BottomCTA v-bind="args"><BaseButton variant="sale" block>다른 결제 수단으로 다시 구매</BaseButton><BaseButton variant="ghost" size="sm" block>주문 내역 보기</BaseButton></BottomCTA>',
  }),
}
