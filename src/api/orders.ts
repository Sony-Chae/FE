import { API } from './endpoints'
import { http } from './http'
import type {
  CursorPage,
  OrderCancelResponse,
  OrderCouponResponse,
  OrderResponse,
  OrderSummaryResponse,
} from '@/types/domain'

/**
 * 주문서를 만든다. 담은 상품이 아니라 보낼 상품을 직접 지정한다 (장바구니와 분리돼 있다).
 * AI 장보기에서 만들 때는 aiCartDraftId 를 같이 보낸다 — 결제되면 그 AI 장바구니가 "결제 완료"로 보인다
 */
export const createOrder = async (items: { productId: number; quantity: number }[], aiCartDraftId?: number) =>
  (await http.post<OrderResponse>(API.orders.create, { items, aiCartDraftId })).data

export const fetchOrder = async (orderId: number) =>
  (await http.get<OrderResponse>(API.orders.detail(orderId))).data

export const fetchMyOrders = async (cursor?: string, size = 10) =>
  (await http.get<CursorPage<OrderSummaryResponse>>(API.orders.mine, { params: { cursor, size } })).data

/** 주문서에서 고를 수 있는 쿠폰. applicable·expectedDiscountAmount를 서버가 판정해 준다 */
export const fetchOrderCoupons = async (orderId: number) =>
  (await http.get<{ coupons: OrderCouponResponse[] }>(API.orders.coupons(orderId))).data.coupons

/**
 * 쿠폰을 적용한다. **보낸 목록이 최종 상태다** — 빈 배열이면 전부 해제된다 (그래서 PUT 이다).
 * 응답은 금액이 다시 계산된 주문서다.
 */
export const applyOrderCoupons = async (orderId: number, couponHistoryIds: number[]) =>
  (await http.put<OrderResponse>(API.orders.coupons(orderId), { couponHistoryIds })).data

/** 주문 취소. 결제 전이면 상태만 바뀌고, 결제 후면 환불까지 된다 (수단은 서버가 안다) */
export const cancelOrder = async (orderId: number) =>
  (await http.post<OrderCancelResponse>(API.orders.cancel(orderId))).data
