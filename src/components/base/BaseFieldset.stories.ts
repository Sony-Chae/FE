import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseFieldset from './BaseFieldset.vue'

/**
 * 선택 항목을 묶는 무테 필드셋. 데이터는 부모가 제공한다.
 */
const meta = {
  title: 'Base/BaseFieldset',
  component: BaseFieldset,
  args: {},
  render: (args) => ({ components: { BaseFieldset }, setup: () => ({ args }), template: `<BaseFieldset><legend>선택</legend><label><input type="checkbox">전체</label></BaseFieldset>` }),
} satisfies Meta<typeof BaseFieldset>

export default meta
type Story = StoryObj<typeof meta>

export const Group: Story = {}
