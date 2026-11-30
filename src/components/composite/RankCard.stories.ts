import type { Meta, StoryObj } from '@storybook/vue3-vite'
import RankCard from './RankCard.vue'

/**
 * 동네 대항전 순위 블록. 왼쪽 원형 순위 + 오른쪽 설명.
 * - inverse(검정): 결제 완료 "망원동에 +1 했어요"
 * - brand-soft(연두): 배송지 "기본 배송지의 동네로 동네 대항전에 참여해요"
 */
const meta = {
  title: 'TimeSale/RankCard',
  component: RankCard,
  args: { rank: 2, tone: 'inverse' },
  render: (args) => ({
    components: { RankCard },
    setup: () => ({ args }),
    template: '<RankCard v-bind="args"><strong>망원동</strong>에 +1 했어요<br /><span class="muted">1위 서교동까지 3개 남았어요</span></RankCard>',
  }),
} satisfies Meta<typeof RankCard>

export default meta
type Story = StoryObj<typeof meta>

export const Inverse: Story = {}
export const BrandSoft: Story = {
  args: { tone: 'brand-soft' },
  render: (args) => ({
    components: { RankCard },
    setup: () => ({ args }),
    template: '<RankCard v-bind="args">기본 배송지의 동네로 <strong>동네 대항전</strong>에 참여해요.</RankCard>',
  }),
}
