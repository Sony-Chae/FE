import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import CategoryFilter from './CategoryFilter.vue'

const categories = [
  { id: 1, name: '과자·간식', productCount: 10, children: ['과자·쿠키', '초콜릿·캔디·껌', '빵·케이크', '아이스크림·빙과', '떡', '견과·땅콩'].map((name, i) => ({ id: 101 + i, name, productCount: 2 })) },
  { id: 2, name: '음료·커피·차', productCount: 10, children: ['탄산·기타음료', '차', '커피'].map((name, i) => ({ id: 201 + i, name, productCount: 2 })) },
  { id: 5, name: '소스·양념·오일', productCount: 10, children: ['장류', '식용유·참기름'].map((name, i) => ({ id: 501 + i, name, productCount: 2 })) },
  { id: 11, name: '기타', productCount: 1, children: [{ id: 1101, name: '기타가공품', productCount: 1 }] },
]

/**
 * 상품 목록의 카테고리 필터. 대분류는 밑줄 탭, 고른 대분류의 세부 카테고리는 그 아래 연한 띠의 칩으로 나눠 보여 준다.
 * 두 줄 모두 옆으로 밀어 넘긴다. 대분류가 "전체"이거나 세부 카테고리가 하나뿐이면 아랫줄은 없다.
 * 데이터: (상품) GET /api/categories
 */
const meta = {
  title: 'Composite/CategoryFilter',
  component: CategoryFilter,
  args: { categories },
  render: (args) => ({
    components: { CategoryFilter },
    setup: () => ({ args, id: ref(args.modelValue) }),
    template: '<CategoryFilter v-bind="args" v-model="id" />',
  }),
} satisfies Meta<typeof CategoryFilter>

export default meta
type Story = StoryObj<typeof meta>

/** 전체: 대분류 탭만 */
export const All: Story = {}

/** 세부 카테고리까지 고른 상태 */
export const SubSelected: Story = { args: { modelValue: 103 } }
