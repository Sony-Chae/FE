import type { Meta, StoryObj } from '@storybook/vue3-vite'
import RankingList from './RankingList.vue'
import { bestSellers } from '@/mocks/data'

/**
 * 판매량 순위 목록 (홈 "최근 3일 많이 팔린 TOP 5"). 모바일은 카드, 데스크톱은 사이드바 자리에 둔다.
 * 1~3위 숫자는 초록, 나머지는 회색. 각 행은 상품 상세로 가는 링크.
 *
 * 데이터: GET /api/rankings/best-sellers?days=3&size=5 (피드/순위 담당 = 나)
 * 서버는 결제 완료 이벤트로 Redis ZSET(rank:daily:{날짜})에 판매량을 더하고,
 * 최근 3일 키를 ZUNIONSTORE로 합쳐 상위 5개를 돌려준다. 결과는 1분 캐시라 updatedLabel로 갱신 시각을 보여 준다.
 */
const meta = {
  title: 'Composite/RankingList',
  component: RankingList,
  args: { items: bestSellers, updatedLabel: '10분 전 갱신' },
} satisfies Meta<typeof RankingList>

export default meta
type Story = StoryObj<typeof meta>

export const Top5: Story = {}
export const Top3: Story = { args: { items: bestSellers.slice(0, 3), title: '오늘 많이 팔린 TOP 3', periodLabel: '오늘' } }
