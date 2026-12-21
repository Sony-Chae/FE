import type { Meta, StoryObj } from '@storybook/vue3-vite'
import WalletBalanceCard from './WalletBalanceCard.vue'

/**
 * 지갑 잔액과 충전 링크를 표시한다. GET /api/wallet의 balance를 사용한다.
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
