import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CouponOffer from './CouponOffer.vue'

/**
 * 상품 상세의 "쿠폰 받기" 띠 (연두 배경 + 펀칭 구멍).
 * 버튼을 누르면 `claim`을 보낸다 → 화면에서 POST /time-sales/{id}/coupon-requests 호출 후
 * 결과를 BottomSheet + CouponResultCard로 보여 준다.
 */
const meta = {
  title: 'TimeSale/CouponOffer',
  component: CouponOffer,
  args: { amount: 5000, remaining: 18, loading: false, disabled: false },
} satisfies Meta<typeof CouponOffer>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Loading: Story = { args: { loading: true } }
