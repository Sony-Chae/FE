import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CategoryGrid from './CategoryGrid.vue'
import { categories } from '@/mocks/data'

/**
 * 홈의 4열 카테고리 아이콘 그리드. 각 항목은 톤 배경 원 + 약칭 + 이름. 대분류는 카테고리 API에서 온다.
 */
const meta = {
  title: 'Composite/CategoryGrid',
  component: CategoryGrid,
  args: { items: categories },
} satisfies Meta<typeof CategoryGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
