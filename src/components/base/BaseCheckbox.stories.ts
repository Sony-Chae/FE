import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseCheckbox from './BaseCheckbox.vue'

/**
 * 라벨을 함께 누를 수 있는 체크박스. 선택 상태는 부모와 동기화한다.
 */
const meta = {
  title: 'Base/BaseCheckbox',
  component: BaseCheckbox,
  args: { modelValue: false },
  render: (args) => ({ components: { BaseCheckbox }, setup: () => ({ args }), template: `<BaseCheckbox v-bind="args">전체 선택</BaseCheckbox>` }),
} satisfies Meta<typeof BaseCheckbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Selected: Story = { args: { modelValue: true, small: true } }
