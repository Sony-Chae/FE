import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ProgressOverlay from './ProgressOverlay.vue'

/**
 * 화면 전체를 반투명하게 덮고 진행 단계를 보여 주는 로딩 (AI 장보기 첫 장바구니 만들기).
 * 기다리는 동안 다른 버튼을 누르지 못하게 막고, 지금 어디까지 됐는지를 ProcessSteps 로 보여 준다.
 * 오래 걸리는 경우(처음 보는 메뉴)는 leavable 로 [나가도 괜찮아요]를 보여 주고, 끝나면 알림으로 알린다.
 * 단계는 부르는 쪽이 정한다 (서버가 단계를 알려 주지 않으면 기다린 시간으로 넘긴다).
 */
const meta = {
  title: 'Composite/ProgressOverlay',
  component: ProgressOverlay,
  parameters: { layout: 'fullscreen' },
  args: {
    message: '채소니가 부대찌개 장바구니를 꾸리고 있어요.',
    steps: [
      { label: '요청 읽기', state: 'done' },
      { label: '재료 정리하고 상품 찾기', state: 'active' },
    ],
    leavable: false,
  },
} satisfies Meta<typeof ProgressOverlay>

export default meta
type Story = StoryObj<typeof meta>

/** 이미 준비해 둔 메뉴: 몇 초 안에 끝난다 */
export const Creating: Story = {}

/** 처음 보는 메뉴: 오래 걸려 [나가도 괜찮아요]와 알림 안내 */
export const Preparing: Story = {
  args: {
    message: '채소니가 열심히 부대찌개 재료를 찾고 있어요. 조금만 기다려 주세요. 완료되면 알림 보내 드릴게요.',
    steps: [
      { label: '부대찌개 재료 정리', state: 'done' },
      { label: '재료마다 상품 찾기', state: 'active' },
      { label: '요리에 맞는 상품인지 확인', state: 'pending' },
    ],
    leavable: true,
  },
}
