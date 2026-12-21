import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CouponField from './CouponField.vue'

/**
 * 주문서의 쿠폰 영역. 주문서에 **항상** 보이고, 데이터에 따라 세 가지 상태가 된다.
 * - applied: 연두 배경 "쿠폰 · 사용 가능 N장 / 첫 주문 감사 3,000원 적용됨" + 변경
 * - available: 흰 배경 "쿠폰 · 사용 가능 N장 / 선택 안 함" + 선택하기
 * - none: 흰 배경 "쿠폰 / 사용 가능한 쿠폰이 없어요" (버튼 없음)
 *
 * 변경·선택하기를 누르면 `open`을 보낸다 → 화면이 쿠폰 시트(BottomSheet + CouponOption)를 연다.
 * 쿠폰 받기는 주문서에서 하지 않는다 (쿠폰함·홈 배너에서). 할인 금액 계산은 서버가 한다.
 * embedded: "쿠폰" 제목이 있는 섹션(SectionCard title="쿠폰") 안에 넣을 때. 라벨에서 "쿠폰"을 빼고,
 * 적용 전에는 바깥 여백·바탕 없이 줄만 그린다 (적용됨의 연두 점선 상자는 그대로).
 */
const meta = {
  title: 'Composite/CouponField',
  component: CouponField,
  args: { applied: { userCouponId: 77, name: '첫 주문 감사', discountAmount: 3000 }, availableCount: 2 },
} satisfies Meta<typeof CouponField>

export default meta
type Story = StoryObj<typeof meta>

/** O1: 쿠폰 적용됨 */
export const Applied: Story = {}
/** P5: 쓸 수 있지만 아직 안 고름 */
export const Available: Story = { args: { applied: null, availableCount: 1 } }
/** P1: 쓸 수 있는 쿠폰 없음 */
export const None: Story = { args: { applied: null, availableCount: 0 } }
/** 섹션 안 (주문서 "쿠폰" 섹션) — 적용 전 */
export const EmbeddedAvailable: Story = { args: { applied: null, availableCount: 2, embedded: true } }
/** 섹션 안 — 적용됨 (연두 점선 상자는 그대로) */
export const EmbeddedApplied: Story = { args: { embedded: true } }
