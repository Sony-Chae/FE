import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import CouponOption from './CouponOption.vue'
import { applicableCoupons, unavailableCoupons } from '@/mocks/data'

/**
 * 쿠폰 선택 시트의 한 줄 (라디오). 같은 name으로 여러 개를 묶고 v-model로 선택한 userCouponId를 받는다.
 * - 사용 가능: 금액(파랑/초록) + 이름 + 조건·기한. 선택되면 초록 테두리 + 연두 배경
 * - 사용 불가(disabledReason): 회색 + 빨간 사유, 선택 불가 (사유는 서버가 계산한 문구 그대로)
 * - "쿠폰 사용 안 함": couponId=null, 금액 없이 label만
 *
 * 선택 후 "이 쿠폰 적용하기"에서 PUT /api/orders/{orderId}/coupon {userCouponId | null}을 부르고,
 * 응답의 amounts로 주문서를 다시 그린다 (프론트는 할인 계산을 하지 않는다).
 */
const meta = {
  title: 'Composite/CouponOption',
  component: CouponOption,
  args: { couponId: 77, name: 'coupon', label: '첫 주문 감사 쿠폰', amount: 3000, detail: '20,000원 이상 · 12월 31일까지' },
} satisfies Meta<typeof CouponOption>

export default meta
type Story = StoryObj<typeof meta>

export const Available: Story = {}
export const Unavailable: Story = {
  args: { couponId: 80, label: '정육 기획전 쿠폰', amount: 10000, disabledReason: '50,000원 이상 주문 시 사용 가능' },
}

/** 시트 안에서 묶어 쓰는 예 (O2) */
export const Group: Story = {
  render: () => ({
    components: { CouponOption },
    setup: () => ({ applicableCoupons, unavailableCoupons, selected: ref<number | null>(77) }),
    template: `<fieldset style="border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:8px">
      <legend class="sr-only">사용할 쿠폰</legend>
      <CouponOption v-for="c in applicableCoupons" :key="c.userCouponId" v-model="selected" name="coupon"
        :coupon-id="c.userCouponId" :label="c.name" :amount="c.discountAmount" :detail="c.condition + ' · ' + c.expiresLabel" />
      <CouponOption v-model="selected" name="coupon" :coupon-id="null" label="쿠폰 사용 안 함" />
      <CouponOption v-for="c in unavailableCoupons" :key="c.userCouponId" v-model="selected" name="coupon"
        :coupon-id="c.userCouponId" :label="c.name" :amount="c.discountAmount" :disabled-reason="c.reason" />
    </fieldset>`,
  }),
}
