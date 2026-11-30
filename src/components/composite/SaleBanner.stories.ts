import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SaleBanner from './SaleBanner.vue'

/**
 * 홈 상단의 타임세일 배너 (검정 카드 + 빨간 원 장식 + 노란 태그 + 카운트다운 칩).
 * 카드 전체가 타임세일 화면으로 가는 링크다.
 */
const meta = {
  title: 'TimeSale/SaleBanner',
  component: SaleBanner,
  args: { tag: '오늘 20:00 타임세일', until: new Date(Date.now() + 252_000).toISOString(), to: '/time-sales' },
  render: (args) => ({
    components: { SaleBanner },
    setup: () => ({ args }),
    template: '<SaleBanner v-bind="args">한우 등심<br /><em>반값</em> 외 4개</SaleBanner>',
  }),
} satisfies Meta<typeof SaleBanner>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
