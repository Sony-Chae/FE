import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CouponCard from './CouponCard.vue'
import type { Coupon } from '@/types/domain'

const base: Coupon = {
  id: 1,
  amount: 2000,
  title: '채소·과일 장보기 쿠폰',
  condition: '채소·과일 10,000원 이상',
  expiresLabel: '12월 15일까지',
  status: 'AVAILABLE',
  tone: 'brand',
}

/**
 * 쿠폰함의 쿠폰. 쿠폰 받기 화면의 CouponReceiveCard와 같은 노랑 티켓 모양이다.
 * status가 AVAILABLE이면 "쓰러 가기" 버튼, USED/EXPIRED면 기울어진 도장을 보여 주고 티켓을 흐리게 한다.
 * 데이터는 GET /api/users/me/coupons (쿠폰함 목록).
 */
const meta = {
  title: 'Composite/CouponCard',
  component: CouponCard,
  args: { coupon: base, to: '/' },
} satisfies Meta<typeof CouponCard>

export default meta
type Story = StoryObj<typeof meta>

export const Available: Story = {}
export const OtherCondition: Story = {
  args: { coupon: { ...base, id: 2, amount: 3000, title: '첫 주문 감사 쿠폰', condition: '20,000원 이상 주문 시', expiresLabel: '12월 31일까지', tone: 'info' } },
}
export const Expired: Story = {
  args: { coupon: { ...base, status: 'EXPIRED', expiresLabel: '11.20 만료' } },
}
export const Used: Story = { args: { coupon: { ...base, status: 'USED' } } }
