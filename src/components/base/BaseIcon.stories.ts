import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseIcon from './BaseIcon.vue'

const ALL = ['home', 'clock', 'ticket', 'receipt', 'cart', 'back', 'bell', 'check', 'close', 'alert', 'pin', 'kakao', 'user', 'search', 'send', 'sparkle', 'refresh', 'info', 'mic'] as const

/**
 * 선 아이콘 세트. 와이어프레임에 쓰인 아이콘만 모아 두었다.
 * 색은 currentColor를 따르므로 부모의 color로 바꾼다.
 * 장식용이면 그대로 쓰고(aria-hidden), 의미가 있으면 label을 준다.
 */
const meta = {
  title: 'Base/BaseIcon',
  component: BaseIcon,
  args: { name: 'home', size: 22, strokeWidth: 2 },
  argTypes: { name: { control: 'select', options: ALL } },
} satisfies Meta<typeof BaseIcon>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** 사용 가능한 아이콘 전체. 새 아이콘이 필요하면 BaseIcon.vue의 PATHS에 추가한다 */
export const Gallery: Story = {
  render: () => ({
    components: { BaseIcon },
    setup: () => ({ all: ALL }),
    template: `<div style="display:grid;grid-template-columns:repeat(4,80px);gap:16px">
      <div v-for="n in all" :key="n" style="display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px">
        <BaseIcon :name="n" />{{ n }}
      </div>
    </div>`,
  }),
}
