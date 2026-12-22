import { API } from './endpoints'
import { http } from './http'
import { isTossConfigured, requestTossPayment } from './toss'
import type { ChargeConfirmResponse, ChargeStartResponse, CursorPage, LedgerResponse, WalletResponse } from '@/types/domain'

export const fetchWallet = async () => (await http.get<WalletResponse>(API.wallet.get)).data

export const fetchLedger = async (cursor?: string, size = 20) =>
  (await http.get<CursorPage<LedgerResponse>>(API.wallet.ledger, { params: { cursor, size } })).data

/**
 * 충전을 시작한다. 서버가 거래를 먼저 기록하고 토스에 넘길 주문번호(UUID)를 만든다.
 * 서버는 이 충전이 무엇 때문인지 모른다 — 주문으로 돌아갈 거면 화면이 orderId를 들고 다녀야 한다.
 */
export const startCharge = async (amount: number) =>
  (await http.post<ChargeStartResponse>(API.wallet.charges, { amount })).data

/** 결제창에서 돌아온 뒤 충전을 확정한다. 금액은 받은 값을 그대로 넘긴다 */
export const confirmCharge = async (pgOrderId: string, paymentKey: string, amount: number) =>
  (await http.post<ChargeConfirmResponse>(API.wallet.chargeConfirm(pgOrderId), { paymentKey, amount })).data

/** 서버 최소 충전 금액 (ChargeStartRequest @Min). 단위도 같다 — 화면은 utils/charge.ts 의 chargeFor 로 만원 단위에 맞춰 보낸다 */
export const MIN_CHARGE = 10000

/**
 * 충전을 시작하고 바로 토스 결제창을 띄운다 (잔액 충전 화면 · 주문서 [충전하고 결제하기] · AI 장바구니 [충전하기] 가 같이 쓴다).
 * ① 서버가 거래를 기록하고 주문번호를 만든다 ② 돌아올 주소에 우리 맥락(next-order)을 싣는다 ③ 서버가 만든 금액·주문번호 그대로 결제창.
 * nextOrderId 를 주면 충전 확정 뒤 충전 완료 화면이 그 주문을 잔액으로 결제한다.
 * 결제창을 닫거나 못 띄우면 TossWindowError, 토스 키가 없으면 Error 를 던진다 — 보여 주는 건 부르는 쪽이 한다.
 */
export const chargeWithToss = async (amount: number, nextOrderId?: number | null) => {
  if (!isTossConfigured) throw new Error('.env.local 에 VITE_TOSS_CLIENT_KEY 를 넣어야 결제창을 띄울 수 있어요.')
  const started = await startCharge(Math.max(amount, MIN_CHARGE))
  const back = new URL('/charges/success', location.origin)
  if (nextOrderId) back.searchParams.set('next-order', String(nextOrderId))
  await requestTossPayment({
    amount: started.amount,
    orderId: started.orderId,
    orderName: started.orderName,
    successUrl: back.toString(),
    failUrl: new URL('/charges/fail', location.origin).toString(),
  })
}
