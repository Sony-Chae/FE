import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CouponReceiveCard from './CouponReceiveCard.vue'
import { couponPromos } from '@/mocks/data'

/**
 * 쿠폰 받기 카드. 쿠폰 받기 화면의 목록과, 상품 상세(이 상품에 받을 수 있는 쿠폰이 있을 때만)에 쓴다.
 * 홈 CouponBanner와 같은 노랑(--color-promo) 티켓 모양을 작게 줄인 것.
 *
 * status로 오른쪽 버튼 자리가 바뀐다.
 * - available: "받기" 버튼 → claim 이벤트 (쿠폰 API 호출은 페이지가 한다)
 * - claiming: 버튼 비활성 (요청 중)
 * - claimed: "받았어요" (주문서에서 자동으로 보임)
 * - already / soldOut / closed: 회색 안내
 * - upcoming: "오픈 예정" (남은 시간은 오픈까지)
 * 남은 시간은 useCountdown이 promo.endsAt과 serverTime으로 계산한다. 0이 되면 timeout을 보낸다.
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
export const Upcoming: Story = { args: { status: 'upcoming' } }
export const Closed: Story = { args: { status: 'closed' } }
/** 선착순 수량 표시 */
export const Remaining: Story = { args: { promo: { ...couponPromos[0]!, remaining: 37 } } }
/** 마감이 없는 쿠폰 */
export const NoDeadline: Story = { args: { promo: { ...couponPromos[0]!, endsAt: undefined } } }
