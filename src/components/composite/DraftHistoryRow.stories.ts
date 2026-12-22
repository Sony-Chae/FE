import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DraftHistoryRow from './DraftHistoryRow.vue'
import { draftHistoryMock } from '@/mocks/data'

/**
 * AI 장보기 내역 한 건 (흰 페이지 위, 행 사이 구분선): [상태] 요청 문장 / 메뉴 · 상품 수 · 금액 / 만든 시각. 버튼은 오른쪽으로 모은다.
 * 작성 중(DRAFTING)·담은 것(COMMITTED)은 [AI 장바구니 보기]로 열고 같은 대화에서 이어서 고칠 수 있다.
 * 데이터: GET /api/ai-cart/drafts?cursor= (내역). 준비 실패(FAILED)는 목록에 없다.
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
/** 결제한 장바구니 */
export const Paid: Story = { args: { item: { ...draftHistoryMock[2]!, paidOrderId: 1664 } } }
