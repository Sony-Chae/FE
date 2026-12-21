import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import DraftAlternativeOption from './DraftAlternativeOption.vue'
import { draftAlternativesMock } from '@/mocks/data'

/**
 * 상품 시트의 "대신 담을 수 있는 상품" 한 줄 (라디오). [썸네일] 이름 + "지금 담긴 상품" / 용량 · 가격 / 무엇을 대신하는지.
 * 데이터: 재료 상품은 GET /api/ai-cart/menu-ingredients/{id}/candidates, 완제품·묶음은 GET /api/ai-cart/substitutes
 * (화면이 DraftAlternative 로 바꿔서 넘긴다). 고르면 PATCH 의 PIN(slotId, productId) 으로 고정한다.
 * 완제품 살펴보기 시트도 같은 카드다 (완제품 목록 → DraftAlternative, 이미 담긴 완제품은 disabled).
 * 오른쪽 끝 › 는 상품 상세(/products/:id)로 간다 — 카드를 누르면 고르고, › 만 상세로 간다.
 */
const meta = {
  title: 'Composite/DraftAlternativeOption',
  component: DraftAlternativeOption,
  args: { alternative: draftAlternativesMock[0]!, name: 'alt', covers: ['햄', '소시지'] },
} satisfies Meta<typeof DraftAlternativeOption>

export default meta
type Story = StoryObj<typeof meta>

/** 지금 담긴 상품 (선택됨) */
export const Current: Story = {
  render: (args) => ({
    components: { DraftAlternativeOption },
    setup: () => ({ args, picked: ref(501) }),
    template: '<DraftAlternativeOption v-bind="args" v-model="picked" />',
  }),
}
/** 재료 하나짜리 후보 */
export const SingleCandidate: Story = { args: { alternative: draftAlternativesMock[1]!, covers: ['햄'] } }
/** 메뉴 전체를 대신하는 완제품 후보 */
export const ReadyMeal: Story = { args: { alternative: draftAlternativesMock[4]!, covers: ['부대찌개'] } }
/** 이미 담긴 완제품 (완제품 살펴보기 시트 — 고를 수 없음) */
export const InDraft: Story = { args: { alternative: { ...draftAlternativesMock[4]!, current: true }, covers: ['부대찌개'], disabled: true } }
