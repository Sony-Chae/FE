import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import ChatInput from './ChatInput.vue'

/**
 * 대화 입력창 + 보내기 버튼 (AI 장보기 하단). Enter 또는 버튼으로 submit 을 보내고 입력을 비운다.
 * 빈 값·공백만 있으면 보내지 않는다. 한글 조합 중 Enter 는 무시한다 (조합이 끝날 때 한 번 더 들어온다).
 */
const meta = {
  title: 'Base/ChatInput',
  component: ChatInput,
  args: { placeholder: '예) 부대찌개 우유 빼고', disabled: false },
  render: (args) => ({
    components: { ChatInput },
    setup: () => ({ args, text: ref(''), sent: ref('') }),
    template: `<div>
      <ChatInput v-bind="args" v-model="text" @submit="sent = $event" />
      <p style="font-size:12px;margin-top:8px">보낸 문장: {{ sent || '(없음)' }}</p>
    </div>`,
  }),
} satisfies Meta<typeof ChatInput>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}
/** 초안을 만드는 동안 */
export const Disabled: Story = { args: { disabled: true } }
/** 말로 입력하기: 마이크 버튼 (음성 인식을 지원하는 브라우저에서만 보인다) */
export const Voice: Story = { args: { voice: true } }
/** 마이크 허용 전에는 듣지 않고 voiceAsk 를 알린다 (Actions 탭에서 확인) */
export const VoiceGuide: Story = { args: { voice: true, voiceGuide: true } }
