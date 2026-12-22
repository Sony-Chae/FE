import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import PaymentMethodOption from './PaymentMethodOption.vue'
import WalletPanel from './WalletPanel.vue'

/**
 * 주문서 결제 수단 한 줄 (라디오 카드). 같은 name으로 묶고 v-model로 PayMethod를 받는다.
 * - WALLET: 충전해 둔 잔액으로 결제. 모자라면 만원 단위로 토스 충전하고 바로 결제 (남는 돈은 잔액에)
 * - TOSS: 토스 바로 결제(카드·토스페이). 잔액은 건드리지 않는다
 *
 * 선택된 카드만 기본 슬롯을 펼친다. 잔액 결제의 계산(WalletPanel)을 여기에 넣는다.
 * 금액 계산은 하지 않는다. 결제 금액·잔액은 주문서·잔액 API 응답을 그대로 넘긴다.
 */
const meta = {
  title: 'Composite/PaymentMethodOption',
  component: PaymentMethodOption,
  args: { method: 'WALLET', name: 'payMethod', label: '잔액 결제', detail: '잔액 12,000원 · 만원 단위로 충전하고 남은 돈은 잔액에', modelValue: 'WALLET' },
} satisfies Meta<typeof PaymentMethodOption>

export default meta
type Story = StoryObj<typeof meta>

export const Checked: Story = {}
export const Unchecked: Story = {
  args: { method: 'TOSS', label: '토스로 바로 결제', detail: '카드·토스페이 · 잔액은 그대로 둬요', modelValue: 'WALLET' },
}

/** 주문서(O1)에서 묶어 쓰는 예. 잔액 결제를 고르면 계산이 펼쳐진다 */
export const Group: Story = {
  render: () => ({
    components: { PaymentMethodOption, WalletPanel },
    setup: () => ({ method: ref<'WALLET' | 'TOSS'>('WALLET') }),
    template: `<fieldset style="border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:8px">
      <legend class="sr-only">결제 수단</legend>
      <PaymentMethodOption v-model="method" method="WALLET" name="pay" label="잔액 결제" detail="잔액 12,000원 · 만원 단위로 충전하고 남은 돈은 잔액에">
        <WalletPanel :balance="12000" :amount="21000" embedded />
      </PaymentMethodOption>
      <PaymentMethodOption v-model="method" method="TOSS" name="pay" label="토스로 바로 결제" detail="카드·토스페이 · 잔액은 그대로 둬요" />
    </fieldset>`,
  }),
}
