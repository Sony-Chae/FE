import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseText from './BaseText.vue'

/**
 * 페이지 간에 공유하는 제목, 안내문과 보조 문구. 데이터 요청 없이 원래 HTML 의미를 유지한다.
 */
const meta = {
  title: 'Base/BaseText',
  component: BaseText,
  args: { variant: 'status', as: 'p' },
  render: (args) => ({ components: { BaseText }, setup: () => ({ args }), template: `<BaseText v-bind="args">주문 상품 3건</BaseText>` }),
} satisfies Meta<typeof BaseText>

export default meta
type Story = StoryObj<typeof meta>

export const Status: Story = { args: { variant: 'status' } }
export const Feedback: Story = { args: { variant: 'feedback' } }
export const Caption: Story = { args: { variant: 'caption' } }
export const Note: Story = { args: { variant: 'note' } }
export const Label: Story = { args: { variant: 'label' } }
export const Positive: Story = { args: { variant: 'positive' } }
export const Group: Story = { args: { variant: 'group' } }
export const Strong: Story = { args: { variant: 'strong' } }
export const Legend: Story = { args: { variant: 'legend' } }
export const Section: Story = { args: { variant: 'section' } }
export const Subtitle: Story = { args: { variant: 'subtitle' } }
export const Heading: Story = { args: { variant: 'heading' } }
export const Title: Story = { args: { variant: 'title' } }
export const Count: Story = { args: { variant: 'count' } }
export const Description: Story = { args: { variant: 'description' } }
