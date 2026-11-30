import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CouponReceiveCard from './CouponReceiveCard.vue'
import { couponPromos } from '@/mocks/data'

/**
 * 상품 상세의 쿠폰 받기 카드 (옵션). 이 상품에 받을 수 있는 쿠폰이 있을 때만 그린다.
 * 홈 CouponBanner와 같은 노랑(--color-promo) 티켓 모양을 작게 줄인 것.
 *
 * status로 오른쪽 버튼 자리가 바뀐다.
 * - available: "받기" 버튼 → claim 이벤트 (쿠폰 담당 API 호출은 페이지가 한다)
 * - claiming: 버튼 비활성 (요청 중)
 * - claimed: "받았어요" (주문서에서 자동으로 보임)
 * - already / soldOut: 회색 안내
 * 남은 시간은 useCountdown이 promo.endsAt과 serverTime으로 계산한다.
 */
const meta = {
  title: 'Composite/CouponReceiveCard',
  component: CouponReceiveCard,
  args: { promo: couponPromos[0]!, status: 'available' },
} satisfies Meta<typeof CouponReceiveCard>

export default meta
type Story = StoryObj<typeof meta>

export const Available: Story = {}
export const Claiming: Story = { args: { status: 'claiming' } }
export const Claimed: Story = { args: { status: 'claimed' } }
export const Already: Story = { args: { status: 'already' } }
export const SoldOut: Story = { args: { status: 'soldOut' } }
