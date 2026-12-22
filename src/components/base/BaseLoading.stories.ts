import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseLoading from './BaseLoading.vue'

/**
 * 조회 중 레이아웃을 유지하는 공통 로딩. API 호출 없이 카드·행·상세 스켈레톤과 추가 조회 표시를 제공한다.
 */
const meta = {
  title: 'Base/BaseLoading', component: BaseLoading,
  args: { mode: 'inline', label: '불러오는 중이에요', count: 3 },
} satisfies Meta<typeof BaseLoading>
export default meta
type Story = StoryObj<typeof meta>
export const Inline: Story = {}
export const Cards: Story = { args: { mode: 'cards', count: 4, label: '상품을 불러오고 있어요' } }
export const Rows: Story = { args: { mode: 'rows' } }
export const Detail: Story = { args: { mode: 'detail' } }
