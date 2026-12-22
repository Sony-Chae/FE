import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CouponTicket from './CouponTicket.vue'

/**
 * 쿠폰함·발급·홈 배너가 공유하는 절취선과 장식용 바코드. 금액과 발급 상태는 부모에서 제공한다.
 */
const meta = {
  title: 'Composite/CouponTicket',
  component: CouponTicket,
  args: {},
  render: (args) => ({ components: { CouponTicket }, setup: () => ({ args }), template: `<CouponTicket v-bind="args"><div style="flex:1;padding:var(--space-5)">3,000원 할인</div><template #stub>쿠폰</template></CouponTicket>` }),
} satisfies Meta<typeof CouponTicket>

export default meta
type Story = StoryObj<typeof meta>

export const Claim: Story = {}
export const Owned: Story = { args: { owned: true } }
export const Banner: Story = { args: { banner: true } }

export const Minimal: Story = { args: { minimal: true }, render: (args) => ({ components: { CouponTicket }, setup: () => ({ args }), template: '<CouponTicket v-bind="args"><div style="padding:var(--space-5)">오늘의 쿠폰 · 3,000원 할인</div></CouponTicket>' }) }
