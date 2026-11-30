/**
 * 도메인 타입 — 백엔드 API 응답(data)과 1:1로 맞춘다.
 * 필드명이 바뀌면 여기만 고치면 되도록, 화면/컴포넌트는 이 타입만 import한다.
 *
 * 명세: Notion > API 명세서 > 결제 / 주문 / 재고 (피드·순위는 캔버스 메모)
 * 담당: 결제·주문·장바구니·재고·피드/순위 = 나 / 상품·쿠폰·회원 = 다른 담당
 */

/** 썸네일 배경 톤 (tokens.css의 --tint-*) */
export type Tone = 'red' | 'green' | 'blue' | 'yellow' | 'orange' | 'purple' | 'neutral'

/* ---------------- 공통 응답 ---------------- */

/** 모든 API 응답 껍데기 [팀 공통 합의 필요] */
export interface ApiResponse<T> {
  isSuccess: boolean
  code: string
  message: string
  data: T
}

/* ---------------- 상품 (상품 담당) ---------------- */

export interface Category {
  key: string
  name: string
  short: string
  tone: Tone
}

/** 목록·카드에 쓰는 상품 요약. salePrice === originalPrice 면 할인 없음 */
export interface ProductSummary {
  id: number
  name: string
  tone: Tone
  imageUrl?: string
  originalPrice: number
  salePrice: number
  /** 할인율(%). 할인 없으면 생략 */
  discountRate?: number
}

export interface ProductDetail extends ProductSummary {
  description: string
  origin: string
  deliveryLabel: string
}

/* ---------------- 재고 (나) ---------------- */

/** GET /api/stocks */
export interface StockInfo {
  productId: number
  available: number
  soldOut: boolean
}

/* ---------------- 피드/순위 (나) ---------------- */

/** GET /api/rankings/best-sellers */
export interface RankingItem {
  rank: number
  product: ProductSummary
  /** 최근 N일 판매 수량 */
  soldCount: number
}

/* ---------------- 쿠폰 (쿠폰 담당) ---------------- */

export type CouponStatus = 'AVAILABLE' | 'USED' | 'EXPIRED'

/** 쿠폰함 (GET /coupons/me) */
export interface Coupon {
  id: number
  amount: number
  title: string
  condition: string
  expiresLabel: string
  status: CouponStatus
  /** 색 띠: brand(초록) / info(파랑) */
  tone: 'brand' | 'info'
  note?: string
}

/** 홈 쿠폰 배너 (기간 한정 쿠폰 홍보) */
export interface CouponPromo {
  id: number
  /** 검정 태그 문구 (예: "오늘만 · 자정까지") */
  tag: string
  /** 큰 제목. 줄바꿈은 \n */
  title: string
  amount: number
  /** 금액 아래 조건 (예: "2만원 이상") */
  condition: string
  /** 마감 시각 (ISO) */
  endsAt: string
}

/** POST /api/coupons/applicable — 이 주문에 쓸 수 있는 쿠폰 */
export interface ApplicableCoupon {
  userCouponId: number
  name: string
  discountAmount: number
  condition: string
  expiresLabel: string
}

/** 이 주문에 쓸 수 없는 쿠폰 + 사유 (사유는 서버가 계산) */
export interface UnavailableCoupon {
  userCouponId: number
  name: string
  discountAmount: number
  reason: string
}

/* ---------------- 회원 (회원 담당) ---------------- */

export interface Address {
  id: number
  label: string
  /** 도로명 주소 · 받는 분 */
  line: string
  isDefault: boolean
}

/* ---------------- 장바구니 (나) ---------------- */

/** GET /api/cart items[] — 가격은 조회 때마다 상품 쪽 최신 값 */
export interface CartItem {
  cartItemId: number
  product: ProductSummary
  quantity: number
  lineAmount: number
  soldOut: boolean
  reason: 'OUT_OF_STOCK' | 'NOT_ON_SALE' | null
}

export interface CartSummary {
  count: number
  originalTotal: number
  productDiscount: number
  totalAmount: number
}

/* ---------------- 주문 (나) ---------------- */

export type OrderStatus = 'PENDING_PAYMENT' | 'PAID' | 'CANCELED' | 'EXPIRED'

/** 배송 단계 [내가 결정: 기본안] — PAID 이후에만 의미 있음 */
export type DeliveryStatus = 'READY' | 'SHIPPING' | 'DELIVERED'

/** 주문 항목 — 주문 시점 가격 스냅샷 */
export interface OrderItem {
  productId: number
  name: string
  tone: Tone
  quantity: number
  originalPrice: number
  salePrice: number
  lineAmount: number
}

/** 금액은 모두 서버 계산값. 프론트는 표시만 한다 */
export interface OrderAmounts {
  originalTotal: number
  productDiscount: number
  couponDiscount: number
  shippingFee: number
  totalAmount: number
}

export interface AppliedCoupon {
  userCouponId: number
  name: string
  discountAmount: number
}

/** GET /api/orders/{orderId} */
export interface OrderDetail {
  orderId: number
  status: OrderStatus
  deliveryStatus?: DeliveryStatus
  items: OrderItem[]
  address: { addressId: number; label: string; line: string }
  amounts: OrderAmounts
  appliedCoupon: AppliedCoupon | null
  /** 쿠폰 시트 "사용 가능 N장" */
  availableCouponCount: number
  expiresAt: string
  createdAt: string
  paidAt: string | null
  /** 결제 시 부족분 충전이 있었으면 그 금액 */
  chargedAmount?: number
}

/** GET /api/orders 목록 한 행 */
export interface OrderSummary {
  orderId: number
  status: OrderStatus
  deliveryStatus?: DeliveryStatus
  title: string
  thumbnail: { name: string; tone: Tone }
  totalAmount: number
  /** 금액 옆 보조 문구 (예: "쿠폰 3,000원 사용") */
  note?: string
  createdAt: string
}

export interface OrderStep {
  label: string
  time: string
  done: boolean
}

/* ---------------- 결제·잔액 (나) ---------------- */

/** GET /api/wallet */
export interface Wallet {
  balance: number
}

export type LedgerType = 'CHARGE' | 'PAYMENT' | 'REFUND' | 'CHARGE_CANCEL'

/** GET /api/wallet/ledger */
export interface LedgerEntry {
  id: number
  type: LedgerType
  title: string
  /** 적립 +, 차감 − */
  amount: number
  balanceAfter: number
  createdAt: string
}

/** POST /api/charges/confirm data.payment.failReason */
export type PayFailReason = 'ORDER_NOT_PAYABLE' | 'OUT_OF_STOCK' | 'COUPON_NOT_APPLICABLE' | 'INSUFFICIENT_BALANCE'

/** POST /api/charges/confirm 응답 */
export interface ChargeConfirmResult {
  chargeId: number
  status: 'APPROVED' | 'FAILED' | 'UNKNOWN'
  chargedAmount: number
  balance: number
  payment: {
    orderId: number
    status: 'COMPLETED' | 'FAILED'
    paidAmount: number
    failReason: PayFailReason | null
  } | null
}

/* ---------------- 타임세일 (타임세일 담당 — 이 앱 화면에서는 쓰지 않음) ----------------
 * 디자인 시스템의 타임세일 컴포넌트(SaleBanner, StockBar, LiveFeed, CouponOffer, CouponResultCard)가 쓰는 타입.
 * 타임세일 화면은 담당자가 따로 붙인다.
 */

export interface LiveFeedItem {
  id: number
  region: string
  text: string
  ago: string
}

export type CouponRequestStatus = 'PENDING' | 'ISSUED' | 'SOLD_OUT' | 'ALREADY_ISSUED'

/* ---------------- 결제 수단 · 쿠폰 받기 ---------------- */

/** 주문서 결제 수단. WALLET = 충전해 둔 잔액(부족분만 토스 충전), TOSS = 토스 바로 결제(카드·토스페이) */
export type PayMethod = 'WALLET' | 'TOSS'

/** 상품 상세 쿠폰 받기 버튼 상태 (쿠폰 담당 API 응답 기준) */
export type CouponClaimStatus = 'available' | 'claiming' | 'claimed' | 'already' | 'soldOut'
