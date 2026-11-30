import type { Meta, StoryObj } from '@storybook/vue3-vite'
import LedgerRow from './LedgerRow.vue'
import { ledger } from '@/mocks/data'

/**
 * 잔액 거래 내역 한 행: [유형 뱃지] 제목 / 시각 ····· ±금액 / 거래 후 잔액.
 * 적립(충전·환불)은 초록 +, 차감(결제·충전 취소)은 기본색 −.
 *
 * 데이터: GET /api/wallet/ledger (wallet_ledger 테이블 그대로 — 추가만 하는 원장).
 * balanceAfter는 그 거래 직후 잔액이라, 위아래 행을 비교하면 원장이 맞는지 눈으로 확인할 수 있다.
 */
const meta = {
  title: 'Composite/LedgerRow',
  component: LedgerRow,
  args: { entry: ledger[0]! },
} satisfies Meta<typeof LedgerRow>

export default meta
type Story = StoryObj<typeof meta>

export const Payment: Story = {}
export const Charge: Story = { args: { entry: ledger[1]! } }
export const Refund: Story = { args: { entry: ledger[2]! } }

/** 목록으로 쌓인 모습 (최신순) */
export const List: Story = {
  render: () => ({
    components: { LedgerRow },
    setup: () => ({ ledger }),
    template: '<div style="background:var(--color-bg-surface);padding:0 16px;border-radius:18px"><LedgerRow v-for="e in ledger" :key="e.id" :entry="e" /></div>',
  }),
}
