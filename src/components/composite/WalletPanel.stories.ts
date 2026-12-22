import type { Meta, StoryObj } from '@storybook/vue3-vite'
import WalletPanel from './WalletPanel.vue'

/**
 * 주문서의 "잔액 결제" 영역. 잔액과 결제 금액을 비교해 두 가지 모양 중 하나를 그린다.
 * - 충분(balance ≥ amount): 현재 잔액 / 결제 금액 −N / 결제 후 잔액(초록)
 * - 부족(balance < amount): 현재 잔액 / 결제 금액 / 부족한 금액(빨강) + "N원을 토스로 충전하고 바로 결제돼요. 남는 M원은 잔액에 남아요" 띠
 *
 * 충전은 만원 단위로 올린다 (utils/charge.ts 의 chargeFor) — 부족분 9,000원이면 10,000원을 충전하고 1,000원이 잔액에 남는다.
 * 화면에서의 부족분은 표시용이다. 금액 검증은 서버가 결제 시도 때 다시 한다.
 * PaymentMethodOption 안에 넣을 때는 embedded로 제목·카드 배경을 뺀다 (제목은 결제 수단 라벨이 대신함).
 * 하단 버튼 문구도 같은 기준(shortfall 유무)으로 고른다 → 화면은 shortfall 계산 결과를 v-bind로 받아 쓴다.
 */
const meta = {
  title: 'Composite/WalletPanel',
  component: WalletPanel,
  args: { balance: 12000, amount: 21000 },
} satisfies Meta<typeof WalletPanel>

export default meta
type Story = StoryObj<typeof meta>

/** P1 · O1: 잔액 부족 */
export const Short: Story = {}
/** P5: 잔액 충분 */
export const Enough: Story = { args: { balance: 25000, amount: 10000 } }
/** 결제 수단 카드 안에 넣을 때 (제목·배경 없음) */
export const Embedded: Story = { args: { embedded: true } }
