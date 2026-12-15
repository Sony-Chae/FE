import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CouponBanner from './CouponBanner.vue'
import BaseCarousel from '@/components/base/BaseCarousel.vue'
import { couponPromos } from '@/mocks/data'

/**
 * 홈 쿠폰 홍보 배너 (시안 A · 노랑 티켓). 기간 한정 쿠폰을 홍보한다.
 * 왼쪽: 검정 태그 + 큰 제목 + 남은 시간(시:분:초 칩) / 점선 절취선 / 오른쪽: 금액 + 조건 + "쿠폰 받기".
 * 타임세일 배너(SaleBanner, 검정·빨강)와 구분되도록 노랑(--color-promo) 계열만 쓴다.
 *
 * 여러 장을 넘기려면 BaseCarousel 안에 넣는다.
 * 남은 시간은 useCountdown이 계산한다 (serverTime을 주면 기기 시계 오차 보정).
 * 내용은 쿠폰 API의 오늘의 쿠폰(GET /api/coupons/today)에서 온다. endsAt이 없으면 남은 시간을 숨기고, remaining이 있으면 남은 수량을 보여 준다.
 */
const meta = {
  title: 'Composite/CouponBanner',
  component: CouponBanner,
  args: { promo: couponPromos[0]!, to: '/coupons' },
} satisfies Meta<typeof CouponBanner>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Category: Story = { args: { promo: couponPromos[1]! } }
/** 선착순 수량 표시 */
export const Remaining: Story = { args: { promo: { ...couponPromos[1]!, remaining: 37 } } }

/** 홈에서 쓰는 형태: BaseCarousel로 3장을 넘긴다 */
export const InCarousel: Story = {
  render: () => ({
    components: { CouponBanner, BaseCarousel },
    setup: () => ({ couponPromos }),
    template: `<BaseCarousel :count="couponPromos.length" label="쿠폰 이벤트">
      <CouponBanner v-for="p in couponPromos" :key="p.id" :promo="p" to="/coupons" />
    </BaseCarousel>`,
  }),
}
