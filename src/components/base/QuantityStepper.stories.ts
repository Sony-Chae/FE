import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import QuantityStepper from './QuantityStepper.vue'

/**
 * 수량 − / + 조절. v-model로 숫자를 주고받는다. (장바구니 항목, 상품 상세 수량)
 * min/max에 닿으면 해당 버튼이 비활성된다.
 * 장바구니에서는 바뀐 "최종 수량"을 그대로 PATCH /api/cart/items/{id} {quantity}로 보낸다.
 * 증감값이 아니라 최종값을 보내야 연타해도 마지막 값으로 맞춰진다(멱등).
 */
const meta = {
  title: 'Base/QuantityStepper',
  component: QuantityStepper,
  args: { modelValue: 1, min: 1, max: 10, label: '유기농 방울토마토 수량' },
  render: (args) => ({
    components: { QuantityStepper },
    setup: () => ({ args, qty: ref(args.modelValue) }),
    template: '<QuantityStepper v-bind="args" v-model="qty" />',
  }),
} satisfies Meta<typeof QuantityStepper>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
/** 최대에 닿으면 + 비활성 */
export const AtMax: Story = { args: { modelValue: 10 } }
/** 품절 */
export const Disabled: Story = { args: { disabled: true } }
