import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ListeningOverlay from './ListeningOverlay.vue'
import chaesoniAvatar from '@/assets/chaesoni-cutout.png'

/**
 * 말로 입력하는 동안 화면을 흐리게 덮고 화면 맨 아래에 채소니만 크게 붙여 (몸통 밑선이 바닥에 닿고 손끝은 잘린다) 듣고 있는 모습을 보여 준다 (AI 장보기 마이크). 판(카드)은 없다.
 * 캐릭터 몸은 가만히 있고 눈을 깜빡인다. 말을 알아들을 때마다 눈이 웃고 잎이 쫑긋한다. 뒤에서는 원이 퍼지고 잎 옆에 소리 물결이 뜬다. 알아들은 문장을 캐릭터 위에 계속 보여 준다.
 * 화면 아무 곳이나 누르면 stop 을 알린다 → 화면이 듣기를 멈춘다. 데이터·API 는 없다 (브라우저 음성 인식).
 */
const meta = {
  title: 'Composite/ListeningOverlay',
  component: ListeningOverlay,
  args: { avatar: chaesoniAvatar },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ListeningOverlay>

export default meta
type Story = StoryObj<typeof meta>

/** 아직 아무 말도 안 했을 때 */
export const Waiting: Story = {}
/** 알아듣는 중 */
export const Hearing: Story = { args: { text: '김치찌개 재료 담아 줘 김치는 집에 있어' } }
