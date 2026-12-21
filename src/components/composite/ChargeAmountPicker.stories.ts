import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import ChargeAmountPicker from './ChargeAmountPicker.vue'

/**
 * 직접 충전 금액 고르기: 위에 빠른 선택 칩 3개(1만/3만/5만원), 아래에 늘 보이는 금액 입력창.
 * 칩을 누르면 입력창에 그 금액이 들어가고, 입력창 금액이 칩과 같으면 그 칩이 켜진다.
 * v-model로 금액(원)을 주고받는다. 입력은 step 단위(기본 1원)로 내림하고 max로 자른다.
 *
 * 금액 검증의 최종 책임은 서버다 (충전 요청 때 최소 1,000원을 다시 확인한다. 단위는 서버가 강제하지 않는다).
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

/** 빠른 선택 금액 (3만원 칩이 켜짐) */
export const Default: Story = {}

/** 칩에 없는 금액 (칩은 모두 꺼지고 입력창에만 보인다) */
export const CustomAmount: Story = { args: { modelValue: 27000 } }
