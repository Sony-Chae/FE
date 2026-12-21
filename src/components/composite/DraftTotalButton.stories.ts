import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DraftTotalButton from './DraftTotalButton.vue'
import BottomCTA from '@/components/layout/BottomCTA.vue'
import ChatInput from '@/components/base/ChatInput.vue'

/**
 * AI 장보기 하단의 장바구니 요약 한 줄: "6개 · 63,910원 · AI 장바구니 보기 ›". 장바구니를 여는 곳은 여기 하나다 (대화 말풍선마다 버튼을 두지 않는다, 2026-12-21).
 * 누르면 화면이 장바구니 시트를 연다. BottomCTA(column) 안에서 입력창 위에 둔다 (B안: 하단은 요약 + 입력창).
 * 금액은 초안 상품 판매가의 표시용 합이다 (실제 금액은 장바구니·주문서에서 서버가 계산한다).
 */
const meta = {
  title: 'Composite/DraftTotalButton',
  component: DraftTotalButton,
  args: { count: 4, amount: 14470 },
} satisfies Meta<typeof DraftTotalButton>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** 하단 CTA 안에서 입력창 위에 */
export const InBottomCTA: Story = {
  render: (args) => ({
    components: { DraftTotalButton, BottomCTA, ChatInput },
    setup: () => ({ args }),
    template: '<BottomCTA direction="column"><DraftTotalButton v-bind="args" /><ChatInput model-value="" placeholder="예) 김치 다른 거 없어?" /></BottomCTA>',
  }),
}
