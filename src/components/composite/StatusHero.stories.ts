import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StatusHero from './StatusHero.vue'

/**
 * 결과 화면 가운데 정렬 블록: 원형 아이콘 + 제목 + 설명.
 * tone: sale(실패·거절), brand(완료·안심), neutral(확인 중·만료처럼 아직 결론이 없거나 중립인 상태)
 * 충전 실패, 주문서 만료 시트 등 "무슨 일이 일어났는지" 알려 주는 곳에 쓴다.
 * 결제 성공처럼 축하하는 큰 히어로는 페이지에서 직접 구성한다.
 */
const meta = {
  title: 'Composite/StatusHero',
  component: StatusHero,
  args: { title: '충전이 완료되지 않았어요', icon: 'alert', tone: 'sale', size: 96 },
  render: (args) => ({
    components: { StatusHero },
    setup: () => ({ args }),
    template: '<StatusHero v-bind="args">카드사에서 승인을 거절했어요.<br />돈은 빠져나가지 않았어요.</StatusHero>',
  }),
} satisfies Meta<typeof StatusHero>

export default meta
type Story = StoryObj<typeof meta>

export const PayFail: Story = {}
export const Expired: Story = { args: { title: '결제 시간이 지났어요', icon: 'clock', size: 76 } }

export const Neutral: Story = { args: { title: '결제 결과를 확인하고 있어요', icon: 'clock', tone: 'neutral' } }
