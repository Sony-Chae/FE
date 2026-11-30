import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CouponResultCard from './CouponResultCard.vue'

/**
 * 쿠폰 받기 결과 4가지 상태. API 상태값을 그대로 status로 넘긴다.
 * - PENDING: 202 접수 → GET /coupon-requests/{id} 0.5초 폴링 중
 * - ISSUED: 발급 완료
 * - SOLD_OUT: 409 COUPON_SOLD_OUT
 * - ALREADY_ISSUED: 409 COUPON_ALREADY_ISSUED
 * 문구는 기본값이 있고, amount만 넘기면 ISSUED 제목에 금액이 들어간다.
 */
const meta = {
  title: 'TimeSale/CouponResultCard',
  component: CouponResultCard,
  args: { status: 'PENDING', amount: 5000, hideCode: false },
  argTypes: { status: { control: 'inline-radio', options: ['PENDING', 'ISSUED', 'SOLD_OUT', 'ALREADY_ISSUED'] } },
} satisfies Meta<typeof CouponResultCard>

export default meta
type Story = StoryObj<typeof meta>

export const Pending: Story = {}
export const Issued: Story = { args: { status: 'ISSUED' } }
export const SoldOut: Story = { args: { status: 'SOLD_OUT' } }
export const AlreadyIssued: Story = { args: { status: 'ALREADY_ISSUED' } }
