import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SearchSuggestList from './SearchSuggestList.vue'

/**
 * 검색어 자동완성 목록. 검색 화면에서 입력 중일 때만 입력창 아래에 보여 준다.
 * 입력한 글자와 겹치는 부분을 초록으로 강조한다.
 * 데이터: (상품) GET /api/products/suggestions
 */
const meta = {
  title: 'Composite/SearchSuggestList',
  component: SearchSuggestList,
  args: {
    keyword: '두부',
    items: [
      { name: '두부조림', categoryId: 405, categoryName: '즉석·냉동 간편식' },
      { name: '국산콩 두부 300g', categoryId: 801, categoryName: '두부' },
      { name: '두부스낵', categoryId: 101, categoryName: '과자·쿠키' },
    ],
  },
} satisfies Meta<typeof SearchSuggestList>

export default meta
type Story = StoryObj<typeof meta>

/** 입력 중: 겹치는 글자 강조 */
export const Default: Story = {}
