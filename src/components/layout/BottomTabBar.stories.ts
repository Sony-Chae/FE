import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BottomTabBar from './BottomTabBar.vue'

/**
 * 하단 탭바 (홈 / 채소니 AI / 지갑 / 마이). 채소니 AI는 원형 얼굴 프로필로 표시한다. 채소니 AI 탭은 AI 장보기 화면(/ai-cart)으로 간다.
 * AI 장보기 화면은 입력창이 하단을 쓰므로 탭바 없이 뒤로가기로 돌아온다. 쿠폰함은 쿠폰 받기 화면의 [내 쿠폰함]으로 들어간다.
 * 타임세일 탭은 타임세일 화면을 붙일 때 추가한다.
 * 활성 탭은 현재 라우트의 meta.tab 으로 자동 결정된다. (router/index.ts 참고)
 * 탭 루트 화면(PageLayout footer 슬롯)에서만 쓰고, 하위 화면은 BottomCTA를 쓴다.
 */
const meta = {
  title: 'Layout/BottomTabBar',
  component: BottomTabBar,
  parameters: { layout: 'fullscreen' },
  args: { active: 'home' },
  argTypes: { active: { control: 'inline-radio', options: ['home', 'ai-cart', 'wallet', 'my'] } },
} satisfies Meta<typeof BottomTabBar>

export default meta
type Story = StoryObj<typeof meta>

export const Home: Story = {}
export const AiCart: Story = { args: { active: 'ai-cart' } }
export const Wallet: Story = { args: { active: 'wallet' } }

export const My: Story = { args: { active: 'my' } }
