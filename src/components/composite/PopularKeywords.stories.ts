import type { Meta, StoryObj } from '@storybook/vue3-vite'
import PopularKeywords from './PopularKeywords.vue'

/**
 * 인기 검색어 순위. 두 열로 1~5위, 6~10위를 보여 주고 3위까지 초록으로 강조한다.
 * 검색이 없던 날에는 빈 배열이 오므로 화면에서 통째로 숨긴다.
 * 데이터: (상품) GET /api/popular-searches — 최근 24시간, 5분마다 갱신
 */
const meta = {
  title: 'Composite/PopularKeywords',
  component: PopularKeywords,
  args: { keywords: ['계란', '두부', '삼겹살', '라면', '우유', '김치', '생수', '닭가슴살', '식빵', '바나나'] },
} satisfies Meta<typeof PopularKeywords>

export default meta
type Story = StoryObj<typeof meta>

/** 10위까지 */
export const Default: Story = {}

/** 집계된 검색어가 적을 때 */
export const Few: Story = { args: { keywords: ['계란', '두부'] } }
