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
 * 쿠폰함의 티켓형 쿠폰. 왼쪽 색 띠 + 금액/조건 + 점선 + 오른쪽 행동.
 * status가 AVAILABLE이면 "쓰러 가기" 버튼, USED/EXPIRED면 기울어진 도장을 보여 준다.
 * 상품 상세에서 "쿠폰 받기" 하는 띠는 CouponOffer를 쓴다.
 */
const meta = {
  title: 'Composite/CouponCard',
  component: CouponCard,
  args: { coupon: base, to: '/' },
} satisfies Meta<typeof CouponCard>

export default meta
type Story = StoryObj<typeof meta>

export const Brand: Story = {}
export const General: Story = {
  args: { coupon: { ...base, id: 2, amount: 3000, title: '첫 주문 감사 쿠폰', condition: '20,000원 이상 주문 시', expiresLabel: '12월 31일까지', tone: 'info' } },
}
export const Expired: Story = {
  args: { coupon: { ...base, status: 'EXPIRED', expiresLabel: '11.20 만료' } },
}
export const Used: Story = { args: { coupon: { ...base, status: 'USED' } } }
