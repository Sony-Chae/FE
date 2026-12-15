import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BottomTabBar from './BottomTabBar.vue'

/**
 * 하단 탭바 (홈 / 쿠폰함 / 주문내역 / 잔액 / 마이).
 * 타임세일 탭은 타임세일 화면을 붙일 때 추가한다.
 * 활성 탭은 현재 라우트의 meta.tab 으로 자동 결정된다. (router/index.ts 참고)
 * 탭 루트 화면(PageLayout footer 슬롯)에서만 쓰고, 하위 화면은 BottomCTA를 쓴다.
 */
const meta = {
  title: 'Layout/BottomTabBar',
  component: BottomTabBar,
  parameters: { layout: 'fullscreen' },
  args: { active: 'home' },
  argTypes: { active: { control: 'inline-radio', options: ['home', 'coupons', 'orders', 'wallet'] } },
} satisfies Meta<typeof BottomTabBar>

export default meta
type Story = StoryObj<typeof meta>

export const Home: Story = {}
export const Coupons: Story = { args: { active: 'coupons' } }
export const Wallet: Story = { args: { active: 'wallet' } }
