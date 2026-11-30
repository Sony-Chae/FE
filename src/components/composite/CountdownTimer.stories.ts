import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CountdownTimer from './CountdownTimer.vue'

const inSec = (s: number) => new Date(Date.now() + s * 1000).toISOString()

/**
 * 남은 시간 표시. 같은 "남은 시간"을 화면마다 다른 모양으로 보여 준다.
 * - chip: 홈 배너의 작은 흰 칩 (00:04:12)
 * - hero: 타임세일 화면의 큰 노란 블록 (시간/분/초 라벨)
 * - pill: 상품 상세 이미지 위 "종료까지 12:48"
 * - bar: 주문서 상단 예약 타이머 + 진행 바 (5분 재고 예약)
 *
 * 시간 계산은 useCountdown composable이 담당하고, 이 컴포넌트는 표현만 한다.
 * 0이 되면 `done` 이벤트를 한 번 보낸다 → 화면에서 만료 시트를 띄우는 등 처리.
 */
const meta = {
  title: 'Composite/CountdownTimer',
  component: CountdownTimer,
  args: { until: inSec(252), variant: 'chip', label: '' },
  argTypes: { variant: { control: 'inline-radio', options: ['chip', 'hero', 'pill', 'bar'] } },
} satisfies Meta<typeof CountdownTimer>

export default meta
type Story = StoryObj<typeof meta>

/** 홈 배너 (검정 배경 위) */
export const Chip: Story = {
  args: { label: '오픈까지' },
  globals: { backgrounds: { value: 'inverse' } },
}

/** 타임세일 화면 큰 타이머 */
export const Hero: Story = {
  args: { variant: 'hero' },
  globals: { backgrounds: { value: 'inverse' } },
}

/** 상품 상세 이미지 위 */
export const Pill: Story = { args: { variant: 'pill', label: '종료까지', until: inSec(768) } }

/** 주문서 5분 재고 예약 */
export const Bar: Story = {
  args: { variant: 'bar', label: '재고를 잡아 뒀어요. 시간 안에 결제해 주세요', until: inSec(282), totalMs: 300_000 },
  parameters: { layout: 'fullscreen' },
}

/** 만료 직후 (회색 바 + 문구 자동 변경) */
export const BarExpired: Story = {
  args: { variant: 'bar', until: inSec(0) },
  parameters: { layout: 'fullscreen' },
}
