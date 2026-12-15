import type { Meta, StoryObj } from '@storybook/vue3-vite'
import RecentKeywords from './RecentKeywords.vue'

/**
 * 최근 검색어. 누르면 다시 검색하고, ×로 하나씩 또는 "전체 삭제"로 모두 지운다.
 * 검색어가 없으면 안내 문구(empty slot)를 보여 준다.
 * 데이터: (회원) GET·DELETE /api/users/me/recent-searches
 */
const meta = {
  title: 'Composite/RecentKeywords',
  component: RecentKeywords,
  args: { keywords: ['순두부', '그릭요거트', '삼겹살', '생수 2L'] },
} satisfies Meta<typeof RecentKeywords>

export default meta
type Story = StoryObj<typeof meta>

/** 검색한 적이 있을 때 */
export const Default: Story = {}

/** 검색어가 없을 때 */
export const Empty: Story = { args: { keywords: [] } }
