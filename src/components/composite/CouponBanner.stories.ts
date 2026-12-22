import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CouponBanner from './CouponBanner.vue'
import BaseCarousel from '@/components/base/BaseCarousel.vue'
import { couponPromos } from '@/mocks/data'

/**
 * 홈 쿠폰 이벤트 배너. 크림 아이보리 단색 바탕(무늬 없음)에 왼쪽에 입체 티켓 그래픽, 가운데에 적용 대상·할인 금액·조건, 오른쪽 끝에 선착순 정원 도장과 남은 수량을 둔다.
 * 종이 쿠폰 모양이다: 내용과 받기 버튼 사이에 절취선(점선)이 있고 양 끝이 반원으로 파여 있다. 남은 시간은 버튼 안에서 센다.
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
export const Remaining: Story = { args: { promo: { ...couponPromos[1]!, total: 100, remaining: 37 } } }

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

export const WithoutCountdown: Story = { args: { promo: { ...couponPromos[0]!, endsAt: undefined, remaining: undefined } } }
export const LongTitle: Story = { args: { promo: { ...couponPromos[0]!, title: '영유아·건강식품을 위한 장보기 쿠폰', amount: 100000, remaining: 0 } } }
