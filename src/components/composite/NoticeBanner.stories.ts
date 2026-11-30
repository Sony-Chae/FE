import type { Meta, StoryObj } from '@storybook/vue3-vite'
import NoticeBanner from './NoticeBanner.vue'
import BaseBadge from '../base/BaseBadge.vue'

/**
 * 한 줄 안내 띠.
 * - warning(노랑): 주의·안내 ("타임세일 쿠폰은 세일이 끝나면 사라져요", "아직 12개 남아 있어요")
 * - brand(연두): 긍정 상태 ("서교동에서 샤인머스캣을 담았어요")
 * 앞에 빨간 점(dot) 또는 badge 슬롯을 둘 수 있다.
 */
const meta = {
  title: 'Composite/NoticeBanner',
  component: NoticeBanner,
  args: { tone: 'warning', dot: true, truncate: false },
  render: (args) => ({
    components: { NoticeBanner },
    setup: () => ({ args }),
    template: '<NoticeBanner v-bind="args">타임세일 쿠폰은 <strong>세일이 끝나면 사라져요</strong></NoticeBanner>',
  }),
} satisfies Meta<typeof NoticeBanner>

export default meta
type Story = StoryObj<typeof meta>

export const Warning: Story = {}

/** 홈 구매 알림 띠 */
export const BrandWithBadge: Story = {
  args: { tone: 'brand', dot: false, truncate: true },
  render: (args) => ({
    components: { NoticeBanner, BaseBadge },
    setup: () => ({ args }),
    template: '<NoticeBanner v-bind="args"><template #badge><BaseBadge>방금</BaseBadge></template><strong>서교동</strong>에서 제철 샤인머스캣 2kg을 담았어요</NoticeBanner>',
  }),
}
