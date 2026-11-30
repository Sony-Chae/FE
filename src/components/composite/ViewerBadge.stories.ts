import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ViewerBadge from './ViewerBadge.vue'

/**
 * 동시 조회수 알약: "● 지금 42명이 보고 있어요". 상품 상세 이미지 왼쪽 아래에 겹쳐 둔다.
 * 초록 점(--color-live)은 실시간 값이라는 표시. count가 바뀌면 aria-live로 스크린리더가 읽는다.
 *
 * 데이터: 상세 화면이 15초마다 POST /api/products/{id}/viewers/heartbeat → 응답 viewerCount
 * 서버는 Redis ZSET(viewers:{productId})에 (세션, 현재 시각)을 넣고 30초 지난 세션을 지운 뒤 ZCARD로 센다.
 * 최근 30초 기준 근사치라 화면을 떠나면 30초 안에 숫자에서 빠진다.
 * minToShow보다 적으면 숨긴다 ("1명이 보고 있어요"는 오히려 인기 없어 보임).
 */
const meta = {
  title: 'Composite/ViewerBadge',
  component: ViewerBadge,
  args: { count: 42, minToShow: 2 },
} satisfies Meta<typeof ViewerBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Many: Story = { args: { count: 1284 } }
/** minToShow 미만이면 아무것도 그리지 않음 */
export const Hidden: Story = { args: { count: 1 } }
