import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ChatBubble from './ChatBubble.vue'
import avatar from '@/assets/chaesoni-agent.png'

/**
 * 대화 말풍선 (AI 장보기). user=오른쪽 초록, assistant=왼쪽 흰색 (avatar 를 주면 왼쪽에 캐릭터 그림. 배경이 투명한 그림을 그대로 보인다).
 * 초안·진행 상황처럼 내용이 큰 답은 말풍선이 아니라 SectionCard 로 그린다.
 */
const meta = {
  title: 'Base/ChatBubble',
  component: ChatBubble,
  args: { role: 'assistant' },
  render: (args) => ({
    components: { ChatBubble },
    setup: () => ({ args }),
    template: '<ChatBubble v-bind="args">{{ args.role === \'user\' ? \'부대찌개 우유 빼고\' : \'어떤 요리를 할까요? 메뉴를 알려 주세요.\' }}</ChatBubble>',
  }),
} satisfies Meta<typeof ChatBubble>

export default meta
type Story = StoryObj<typeof meta>

export const Assistant: Story = {}
export const User: Story = { args: { role: 'user' } }
export const WithAvatar: Story = { args: { avatar, avatarAlt: '채소니' } }

export const Thinking: Story = { args: { thinking: true, avatar, avatarAlt: '채소니' } }
