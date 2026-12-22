import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DraftMenuSection from './DraftMenuSection.vue'
import { draftMock, draftReadyMealMock, draftSimilarDishMock } from '@/mocks/data'

/**
 * AI 장보기 장바구니 시트의 본문 — 장바구니가 그려지는 유일한 곳 (2026-12-20 B안, docs ai-cart-plan.md 2절).
 * 데이터: 초안 응답(POST·GET·PATCH /api/ai-cart/drafts)의 menus[] 한 건 + 화면이 더한 개수·금액.
 *
 * 위에서 아래로:
 * 1. 머리: 요리 이름 · N개 · 금액 + [장바구니에 담기] → commit
 * 0-1. 맨 위 conditions 슬롯 (적용된 건강 정보: 알레르기 [바꾸기]). 메뉴가 여러 개면 첫 메뉴에만
 * 3. 담긴 상품 ⓘ — ⓘ 를 누르면 기본으로 고른 기준을 보여 준다. 줄마다 ↻ → change, ✕ → remove (DraftItemRow)
 * 4. 빠진 재료 — 이유별로 묶어 한 줄에 재료를 모은다 (missingGroups): 상품이 없어요 · 알레르기가 든 상품뿐 · 품절은 이름만,
 *    알레르기 표시가 없음은 [재료 직접 고르기 ›] → confirm, 직접 뺐어요 · 집에 있어요는 [+ 재료] → add (2026-12-21)
 * 5. 추가해도 좋을 재료 — 취향 재료·기본 조미료 (안 담음·집에 있음). ✕로 뺀 취향 재료도 여기로 돌아온다
 *    [추가하기]·칩을 누르면 바로 담는다 (add → PATCH 한 번). 담을 상품이 없으면 빠진 재료로 옮겨 이유를 보인다
 *
 * 바꾸기 요청은 화면(페이지)이 보낸다 — 여기서는 무엇을 눌렀는지만 알린다.
 */

const meta = {
  title: 'Composite/DraftMenuSection',
  component: DraftMenuSection,
  args: { menu: draftMock.menus[0]!, count: 4, amount: 34480, disabled: false },
  decorators: [() => ({ template: '<div style="background:var(--color-bg-surface);padding:16px;border-radius:18px"><story /></div>' })],
} satisfies Meta<typeof DraftMenuSection>

export default meta
type Story = StoryObj<typeof meta>

/** 묶음 상품 + 재료, 두부는 빠진 재료(상품이 없어요), 추가해도 좋을 재료 칩 */
export const Products: Story = {}
/** 결제한 장바구니: 결제 완료 뱃지 + [주문 보기]·[새 장바구니로] */
export const Paid: Story = { args: { paidOrderId: 1664 } }
/** 완제품 하나로 담음 */
export const ReadyMeal: Story = { args: { menu: draftReadyMealMock.menus[0]!, count: 1, amount: 12900 } }
/** 필수 재료를 직접 뺐다 → "빠진 재료" 줄에 [추가하기] */
export const RemovedIngredient: Story = {
  args: {
    menu: {
      ...draftMock.menus[0]!,
      ingredients: draftMock.menus[0]!.ingredients.map((i, n) => (n === 0 ? { ...i, state: 'OFF' as const } : i)),
    },
  },
}
/** 빠진 재료 이유: 상품이 없음 · 알레르기 표시가 없는 상품뿐 (버튼 없음) + 직접 뺀 재료 ([추가하기]) */
export const MissingReasons: Story = {
  args: {
    menu: {
      ...draftMock.menus[0]!,
      ingredients: draftMock.menus[0]!.ingredients.map((i, n) => (n === 0 ? { ...i, state: 'OFF' as const } : i)),
      missingSlots: [
        { slotId: draftMock.menus[0]!.uncoveredSlotIds[0]!, status: 'NOT_IN_CATALOG', unconfirmedCount: 0 },
        { slotId: draftMock.menus[0]!.ingredients[1]!.slotId, status: 'NEEDS_CONFIRMATION', unconfirmedCount: 12 },
      ],
    },
  },
}
/** 적용 조건 슬롯 */
export const WithConditions: Story = {
  render: (args) => ({
    components: { DraftMenuSection },
    setup: () => ({ args }),
    template: `<DraftMenuSection v-bind="args"><template #conditions><div style="font-size:14px">알레르기 · 우유 [바꾸기]</div></template></DraftMenuSection>`,
  }),
}
/** 비슷한 요리로 담음 */
export const SimilarDish: Story = { args: { menu: draftSimilarDishMock.menus[0]! } }
/** 바꾸는 중 */
export const Busy: Story = { args: { disabled: true } }
