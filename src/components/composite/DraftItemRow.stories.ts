import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DraftItemRow from './DraftItemRow.vue'
import { draftItemsMock, draftReadyMealMock, draftSimilarDishMock } from '@/mocks/data'

/**
 * AI 장보기 장바구니의 담긴 상품 한 줄: [썸네일] 이름 / 용량 · 수량 / 대신하는 재료 ····· 가격 [↻] [✕].
 * 이름·사진·가격 쪽을 누르면 상품 상세(/products/{id})로 간다. editable 이면 오른쪽에
 * ↻(다른 상품 → change, 화면이 후보 화면을 연다)와 ✕(빼기 → remove)가 붙는다.
 * loading 이면 상품 없이 회색 자리만 그린다 (상품을 찾는 동안).
 * 데이터: 초안 응답(POST·GET·PATCH /api/ai-cart/drafts)의 menus[].items[].
 *
 * 대신하는 재료 한 줄과 표시(배지)는 여기 한 곳에서만 정한다 (ai-cart-plan.md 2절):
 * - 재료 한 줄: 재료 하나면 "김치", 둘이면 "햄·소시지 대신", 셋 이상이면 "양파·고춧가루 외 2개 대신"
 * - 완제품(READY_MEAL) → "완제품"
 * - 애매(AMBIGUOUS)이고 재료 하나짜리가 아니면 → "비슷한 요리 · {originalDish}"
 * - 사용자가 고른 상품(pinned) → "내가 고름"
 * - 대표·맞음은 정상이라 표시하지 않는다
 */
const meta = {
  title: 'Composite/DraftItemRow',
  component: DraftItemRow,
  args: { item: draftItemsMock[0]!, covers: ['햄', '소시지'], editable: true, linked: true, disabled: false },
} satisfies Meta<typeof DraftItemRow>

export default meta
type Story = StoryObj<typeof meta>

/** 여러 재료를 대신하는 묶음 상품 */
export const Partial: Story = {}
/** 재료 하나짜리 + 할인 중 */
export const SingleOnSale: Story = { args: { item: draftItemsMock[2]!, covers: ['김치'] } }
/** 완제품 하나로 메뉴 전체를 대신 */
export const ReadyMeal: Story = {
  args: { item: draftReadyMealMock.menus[0]!.items[0]!, covers: ['햄', '소시지', '고추장', '고춧가루', '김치', '대파', '두부'] },
}
/** 맞는 상품이 없어 비슷한 요리로 담음 */
export const SimilarDish: Story = { args: { item: draftSimilarDishMock.menus[0]!.items[0]!, covers: ['카레', '감자'] } }
/** 사용자가 후보 화면에서 고른 상품 */
export const Pinned: Story = { args: { item: { ...draftItemsMock[3]!, pinned: true }, covers: ['두부'] } }
/** 보기만 — ↻·✕ 없이 */
export const ReadOnly: Story = { args: { editable: false } }
/** 대신하는 재료가 셋 이상 — "외 N개 대신" */
export const ManyCovers: Story = { args: { covers: ['양파', '고춧가루', '다진마늘', '고추장'] } }
/** 상품을 찾는 중 — 회색 자리만 */
export const Loading: Story = { args: { item: undefined, loading: true } }
