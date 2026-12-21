import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ChatBubble from '@/components/base/ChatBubble.vue'
import AgentAvatar from './AgentAvatar.vue'

/**
 * 채소니 원본과 눈·새싹 좌표를 함께 관리한다. API 요청 없이 음성 인식 상태에 반응한다.
 */
const meta = {
  title: 'Composite/AgentAvatar',
  component: AgentAvatar,
  args: {},
} satisfies Meta<typeof AgentAvatar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Listening: Story = { args: { listening: true } }
export const Hearing: Story = { args: { listening: true, hearing: true } }

export const InChat: Story = {
  render: () => ({
    components: { AgentAvatar, ChatBubble },
    template: '<ChatBubble><template #avatar><AgentAvatar alt="채소니" /></template>어떤 요리를 할까요?</ChatBubble>',
  }),
}
