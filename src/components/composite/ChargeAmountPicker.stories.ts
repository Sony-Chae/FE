import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import ChargeAmountPicker from './ChargeAmountPicker.vue'

/**
 * 직접 충전 금액 고르기: 빠른 선택 칩(1만/3만/5만원) + 직접 입력.
 * v-model로 금액(원)을 주고받는다. 직접 입력은 1,000원 단위로 내림하고 min~max로 자른다.
 *
 * 금액 검증의 최종 책임은 서버다 (POST /api/charges가 최소·최대·단위를 다시 확인).
 * 여기서는 잘못된 금액으로 토스 결제창까지 가는 것만 막는다.
 */
const meta = {
  title: 'Composite/ChargeAmountPicker',
  component: ChargeAmountPicker,
  args: { modelValue: 30000 },
  render: (args) => ({
    components: { ChargeAmountPicker },
    setup: () => ({ args, amount: ref(args.modelValue) }),
    template: '<ChargeAmountPicker v-bind="args" v-model="amount" /><p style="margin-top:12px">선택: {{ amount.toLocaleString() }}원</p>',
  }),
} satisfies Meta<typeof ChargeAmountPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
