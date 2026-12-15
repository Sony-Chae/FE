import type { Meta, StoryObj } from '@storybook/vue3-vite'
import RankingList from './RankingList.vue'
import { bestSellers } from '@/mocks/data'

/**
 * 판매량 순위 목록 (홈 "최근 3일 많이 팔린 TOP 10"). 모바일은 카드, 데스크톱은 사이드바 자리에 둔다.
 * 1~3위 숫자는 초록, 나머지는 회색. 상품명 아래에 판매 수량, 오른쪽에 판매가를 보여 준다. 각 행은 상품 상세로 가는 링크.
 * initialCount보다 많으면 나머지는 접어 두고 "더 보기"로 펼친다.
 *
 * 데이터: (상품) GET /api/products/best-sellers — 결제 완료 주문을 서버가 1분마다 다시 집계한다
 */
const meta = {
  title: 'Composite/RankingList',
  component: RankingList,
  args: { items: bestSellers },
} satisfies Meta<typeof RankingList>

export default meta
type Story = StoryObj<typeof meta>

/** 5위까지 보이고 "더 보기"로 10위까지 펼친다 */
export const Top10: Story = {
  args: { items: [...bestSellers, ...bestSellers].map((b, i) => ({ ...b, rank: i + 1, product: { ...b.product, id: i + 1 } })) },
}
/** initialCount 이하면 더 보기 버튼이 없다 */
export const Top5: Story = { args: { title: '최근 3일 많이 팔린 TOP 5' } }
export const Top3: Story = { args: { items: bestSellers.slice(0, 3), title: '오늘 많이 팔린 TOP 3' } }
