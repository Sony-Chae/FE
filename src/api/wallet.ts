import { API } from './endpoints'
import { http } from './http'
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
