import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ChatBubble from '@/components/base/ChatBubble.vue'
import AgentAvatar from './AgentAvatar.vue'

/**
 * 채소니 원본과 눈·새싹 좌표를 함께 관리한다. 원본 눈을 분리해 눈 깜빡임과 음성 인식 상태를 표현한다.
 */
const meta = {
  title: 'Composite/AgentAvatar',
  component: AgentAvatar,
  args: {},
} satisfies Meta<typeof AgentAvatar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Animated: Story = { args: { animated: true } }
export const Listening: Story = { args: { listening: true } }
export const Hearing: Story = { args: { listening: true, hearing: true } }

export const InChat: Story = {
  render: () => ({
    components: { AgentAvatar, ChatBubble },
    template: '<ChatBubble><template #avatar><AgentAvatar profile /></template>어떤 요리를 할까요?</ChatBubble>',
  }),
}

/** 원래 눈이 남지 않는지 확인하는 정지 상태. */
export const EyesClosed: Story = { args: { animated: true, hearing: true } }
export const Hanging: Story = { args: { animated: true, hanging: true } }
export const HangingEyesClosed: Story = { args: { animated: true, hanging: true, hearing: true } }

/** 채팅 소개: 눈 깜빡임과 작은 부유 모션. */
export const Gentle: Story = { args: { animated: true, motion: 'gentle' } }
/** 홈 배너: 새싹 흔들림과 부유 모션을 함께 강조. */
export const Lively: Story = { args: { animated: true, motion: 'lively' } }

/** 말풍선의 원형 얼굴 프로필. 눈·부유 모션을 사용하지 않는다. */
export const Profile: Story = { args: { profile: true } }
