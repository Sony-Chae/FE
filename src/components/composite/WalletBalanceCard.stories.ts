import type { Meta, StoryObj } from '@storybook/vue3-vite'
import WalletBalanceCard from './WalletBalanceCard.vue'

/**
 * C안 미니멀 지갑: 큰 잔액과 민트 충전 버튼. GET /api/wallet의 balance를 표시하고 읽기 전·실패를 금액과 구분한다.
 */
const meta = {
  title: 'Composite/WalletBalanceCard',
  component: WalletBalanceCard,
  args: { balance: 24500 },
} satisfies Meta<typeof WalletBalanceCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Empty: Story = { args: { balance: 0 } }
export const Large: Story = { args: { balance: 123456789 } }

export const Loading: Story = { args: { loading: true } }
export const Unavailable: Story = { args: { unavailable: true } }
