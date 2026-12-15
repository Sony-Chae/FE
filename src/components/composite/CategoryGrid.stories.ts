import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CategoryGrid from './CategoryGrid.vue'
import { categories } from '@/mocks/data'
import { CATEGORY_ICON } from '@/utils/categoryIcons'

const names = ['과자·간식', '음료·커피·차', '정육·가공육', '면·간편식', '소스·양념·오일', '수산·해산물', '유제품·계란', '김치·반찬·두부']

/**
 * 홈의 4열 카테고리 아이콘 그리드. 각 항목은 톤 배경 원 + 그림 + 이름. 대분류는 카테고리 API에서 온다.
 * 그림(icon)이 없는 카테고리는 원 안에 약칭(short)을 보여 준다.
 */
const meta = {
  title: 'Composite/CategoryGrid',
  component: CategoryGrid,
  args: { items: categories.map((c, i) => ({ ...c, name: names[i]!, icon: CATEGORY_ICON[i + 1] })) },
} satisfies Meta<typeof CategoryGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
/** 그림이 없는 카테고리는 약칭으로 */
export const WithoutIcon: Story = { args: { items: categories } }
