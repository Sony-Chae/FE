import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ShoppingAgent from './ShoppingAgent.vue'

/**
 * 홈에서 AI 장보기로 이동하거나 대화 시작 안내를 보여 준다. API 호출은 부모가 맡는다.
 */
const meta = {
  title: 'Composite/ShoppingAgent',
  component: ShoppingAgent,
  args: {},
} satisfies Meta<typeof ShoppingAgent>

export default meta
type Story = StoryObj<typeof meta>

export const Welcome: Story = {}
export const Compact: Story = { args: { compact: true } }
