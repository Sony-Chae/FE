import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseList from './BaseList.vue'

/**
 * 간격이 좁은 안내 목록. 각 항목의 데이터는 호출부에서 제공한다.
 */
const meta = {
  title: 'Base/BaseList',
  component: BaseList,
  args: {},
  render: (args) => ({ components: { BaseList }, setup: () => ({ args }), template: `<BaseList><li>재료 확인</li><li>담은 상품 확인</li></BaseList>` }),
} satisfies Meta<typeof BaseList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
