import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DraftHistoryRow from './DraftHistoryRow.vue'
import { draftHistoryMock } from '@/mocks/data'

/**
 * AI 장보기 내역 한 건 (흰 페이지 위, 행 사이 구분선): [상태] 요청 문장 / 메뉴 · 상품 수 · 금액 / 만든 시각. 버튼은 오른쪽으로 모은다.
 * 작성 중(DRAFTING)은 [이 장바구니로 대화하기], 담은 것(COMMITTED)은 [담은 장바구니 열어서 고치기]로 이어서 고치고 다시 담을 수 있다.
 * 데이터: 내역 API — **백엔드에 아직 없다 (목업, 제안 GET /api/ai-cart/drafts?cursor=)**. 준비 실패(FAILED)는 목록에 없다.
 * 상태 → 배지는 여기 한 곳에서만 정한다.
 */
const meta = {
  title: 'Composite/DraftHistoryRow',
  component: DraftHistoryRow,
  args: { item: draftHistoryMock[0]! },
} satisfies Meta<typeof DraftHistoryRow>

export default meta
type Story = StoryObj<typeof meta>

export const Drafting: Story = {}
export const Preparing: Story = { args: { item: draftHistoryMock[1]! } }
export const Committed: Story = { args: { item: draftHistoryMock[2]! } }
