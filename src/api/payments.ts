import { API } from './endpoints'
import { http } from './http'
import type { PaymentResponse, PayMethod } from '@/types/domain'

/**
 * 결제를 시작한다.
 * - `WALLET`: 이 호출로 결제가 끝난다 (`status: PAID`, `balanceAfter`)
 * - `TOSS`: 거래만 만들고 끝난다 (`pgOrderId`·`orderName`). 결제창을 띄우는 건 화면 몫이고,
 *   **이 시점에 재고가 점유된다** — 결제창을 닫아도 바로 풀리지 않는다
 *
 * `clearCartItemIds` 는 결제가 끝나면 치울 장바구니 행이다. **보낸 것만 지운다** —
 * 서버가 주문 상품으로 추측하면 바로구매한 상품이 장바구니에 있을 때 같이 지워진다.
 */
export const startPayment = async (orderId: number, method: PayMethod, clearCartItemIds?: number[]) =>
  (await http.post<PaymentResponse>(API.orders.payments(orderId), { method, clearCartItemIds })).data

/**
 * 토스 결제창에서 돌아온 뒤 승인을 확정한다.
 * 금액은 결제창이 돌려준 값을 그대로 넘긴다 — 프론트에서 만들면 위조를 승인하게 된다.
 */
export const confirmPayment = async (orderId: number, paymentKey: string, amount: number) =>
  (await http.post<PaymentResponse>(API.orders.paymentConfirm(orderId), { paymentKey, amount })).data
