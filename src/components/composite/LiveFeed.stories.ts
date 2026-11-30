import type { Meta, StoryObj } from '@storybook/vue3-vite'
import LiveFeed from './LiveFeed.vue'

/**
 * 실시간 구매 알림 목록 (검은 카드). "지금 이웃들이 사는 중".
 * SSE로 받은 이벤트를 items 맨 앞에 넣고 최근 3개만 유지하면 된다.
 * role="log"라 스크린리더가 새 항목을 읽어 준다.
 */
const meta = {
  title: 'TimeSale/LiveFeed',
  component: LiveFeed,
  args: {
    highlight: '1위 망원동 42개',
    items: [
      { id: 1, region: '망원동', text: '한우 등심 1개 구매', ago: '방금' },
      { id: 2, region: '서교동', text: '한우 등심 1개 구매', ago: '2초 전' },
      { id: 3, region: '연남동', text: '한우 등심 1개 구매', ago: '3초 전' },
    ],
  },
} satisfies Meta<typeof LiveFeed>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
