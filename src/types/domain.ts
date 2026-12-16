/**
 * 도메인 타입 — 백엔드 API 응답(data)과 1:1로 맞춘다.
 * 필드명이 바뀌면 여기만 고치면 되도록, 화면/컴포넌트는 이 타입만 import한다.
 *
 * 명세: Notion > API 명세서 > 결제 / 주문 / 재고 (피드·순위는 캔버스 메모)
 */

/** 썸네일 배경 톤 (tokens.css의 --tint-*) */
export type Tone = 'red' | 'green' | 'blue' | 'yellow' | 'orange' | 'purple' | 'neutral'

/* ---------------- 공통 응답 ---------------- */

/** 실패 응답 본문. 성공 응답은 껍데기 없이 데이터가 바로 온다 */
export interface ApiErrorBody {
  /** 예: "COUPON409-SOLD_OUT" */
  code: string
  /** 사용자에게 그대로 보여 줄 수 있는 문구 */
  message: string
  details?: unknown
}

/** 커서(무한 스크롤) 페이지 응답 */
export interface CursorPage<T> {
  content: T[]
  /** 다음 요청의 cursor. 마지막 페이지면 null */
  nextCursor: string | null
  hasNext: boolean
}

/* ---------------- 상품 (상품 API) ---------------- */

export interface Category {
  key: string
  name: string
  /** 그림이 없을 때 원 안에 보여 줄 약칭 */
  short: string
  tone: Tone
  /** 카테고리 그림 주소 */
  icon?: string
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
  soldOut?: boolean
}

/** GET /api/categories 한 건 (대분류). 소분류는 children */
export interface CategoryResponse {
  id: number
  name: string
  productCount: number
  children: { id: number; name: string; productCount: number }[]
}

/** GET /api/products 한 건. 할인 중이 아니면 discountRate·discountedPrice가 null */
export interface ProductSummaryResponse {
  id: number
  name: string
  /** 정가 */
  price: number
  discountRate: number | null
  discountedPrice: number | null
  stockQuantity: number
  soldOut: boolean
  imageUrl: string | null
  categoryId: number
  categoryName: string
}

/** GET /api/products/best-sellers (최근 3일, 최대 10개. 품절 상품은 빠진다) */
export interface BestSellersResponse {
  products: { rank: number; product: ProductSummaryResponse; soldCount: number }[]
  /** 순위를 계산한 시각 (KST). 아직 계산 전이면 null */
  updatedAt: string | null
}

/** GET /api/products/suggestions 한 건. name으로 다시 검색한다 */
export interface SearchSuggestion {
  name: string
  categoryId: number
  categoryName: string
}

/** GET /api/products/{productId} */
export interface ProductDetailResponse extends Omit<ProductSummaryResponse, 'categoryId' | 'categoryName'> {
  /** 소분류 + 대분류(parent) */
  category: { id: number; name: string; parentId: number; parentName: string }
  manufacturer: string | null
  seller: string | null
  capacity: string | null
  allergy: string | null
  rawMaterials: string | null
  nutrient: string | null
}

export type ProductSort = 'LATEST' | 'PRICE_ASC' | 'PRICE_DESC' | 'NAME'

/** 상품 목록·개수 조회 조건 */
export interface ProductFilter {
  /** 대분류(1~11) 또는 소분류(101~) id */
  categoryId?: number
  keyword?: string
  /** 기본은 품절 제외 */
  includeSoldOut?: boolean
  discountOnly?: boolean
}

/** 상품 상세 (목업용. 실제 응답은 ProductDetailResponse) */
export interface ProductDetail extends ProductSummary {
  description: string
  origin: string
  deliveryLabel: string
}

/* ---------------- 재고 ---------------- */

/** 재고 */
export interface StockInfo {
  productId: number
  available: number
  soldOut: boolean
}

/* ---------------- 피드/순위 ---------------- */

/** 판매량 순위 */
export interface RankingItem {
  rank: number
  product: ProductSummary
  /** 최근 N일 판매 수량 */
  soldCount: number
}

/* ---------------- 쿠폰 (쿠폰 API) ---------------- */

export type CouponStatus = 'AVAILABLE' | 'USED' | 'EXPIRED'

/** 쿠폰함 */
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
  /** 카운트다운 목표 시각 (ISO). 발급 중이면 마감, 오픈 전이면 오픈 시각. 마감이 없는 쿠폰은 생략 */
  endsAt?: string
  /** 남은 수량 (선착순) */
  remaining?: number
}

/** 선착순 쿠폰 발급 상태. SCHEDULED 오픈 전 / OPEN 발급 중 / SOLD_OUT 소진 / CLOSED 마감 */
export type CouponIssueStatus = 'SCHEDULED' | 'OPEN' | 'SOLD_OUT' | 'CLOSED'

/** GET /api/coupons 한 건. 시각은 모두 시간대 표시가 없는 한국 시간 */
export interface CouponResponse {
  couponId: number
  name: string
  /** 적용 대상 대분류. null이면 전체 상품 */
  categoryId: number | null
  status: CouponIssueStatus
  opensAt: string
  closesAt: string | null
  secondsUntilOpen: number
  totalQuantity: number
  remainingQuantity: number
  discountAmount: number
  minOrderAmount: number
}

/** GET /api/coupons/today 한 건 (오늘의 회차 쿠폰) */
export interface TodayCouponResponse extends CouponResponse {
  categoryName: string
  secondsUntilClose: number
  /** 내가 받았는지. 로그인 전이면 null */
  issued: boolean | null
}

/** GET /api/coupons/{couponId}/stock (폴링용) */
export interface CouponStockResponse {
  couponId: number
  status: CouponIssueStatus
  totalQuantity: number
  remainingQuantity: number
}

/** GET /api/users/me/coupons 한 건 */
export interface MyCouponResponse {
  /** 발급 id. 주문에 적용할 때 쓴다 */
  couponHistoryId: number
  couponId: number
  name: string
  categoryId: number | null
  discountAmount: number
  minOrderAmount: number
  status: CouponStatus
  issuedAt: string
  expiresAt: string
}

/** 이 주문에 쓸 수 있는 쿠폰 */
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

/* ---------------- 회원 (회원 API) ---------------- */

/** GET /api/users/me */
export interface UserResponse {
  userId: number
  provider: string
  nickname: string | null
  email: string | null
  profileImageUrl: string | null
  role: 'USER' | 'ADMIN'
}

export interface Address {
  id: number
  label: string
  /** 도로명 주소 · 받는 분 */
  line: string
  isDefault: boolean
}

/* ---------------- 장바구니 ---------------- */

/** 조회 시점의 재고 상태. 최종 판정은 결제할 때 서버가 한다 */
export type CartStockStatus =
  /** 재고 없음. 주문할 수 없다 */
  | 'SOLD_OUT'
  /** 담은 수량보다 재고가 적다. 줄이면 주문할 수 있다 */
  | 'INSUFFICIENT'
  /** 주문할 수 있지만 10개 미만 */
  | 'LOW_STOCK'
  | 'SUFFICIENT'

/** GET /api/cart 의 항목 하나 */
export interface CartItemResponse {
  cartItemId: number
  productId: number
  productName: string
  imageUrl: string | null
  price: number
  discountRate: number | null
  discountedPrice: number | null
  /** 실제 적용 단가 */
  unitPrice: number
  quantity: number
  lineAmount: number
  lineListAmount: number
  stockQuantity: number
  stockStatus: CartStockStatus
}

/** GET /api/cart, 담기, 수량 변경의 응답. 합계는 상품 금액만 (배송비·쿠폰은 주문서) */
export interface CartResponse {
  items: CartItemResponse[]
  itemCount: number
  listAmount: number
  productDiscountAmount: number
  itemsAmount: number
}

/** 장바구니 항목 — 가격은 조회 때마다 상품 쪽 최신 값 */
export interface CartItem {
  cartItemId: number
  product: ProductSummary
  quantity: number
  lineAmount: number
  stockQuantity: number
  stockStatus: CartStockStatus
}

/* ---------------- 주문 ---------------- */

export type OrderStatus = 'PENDING_PAYMENT' | 'PAID' | 'CANCELED' | 'EXPIRED'

/** 배송 단계 (기본안) — PAID 이후에만 의미 있음 */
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

/** 주문 상세 */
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

/** 주문 목록 한 행 */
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

/* ---------------- 결제·잔액 ---------------- */

/** 잔액 */
export interface Wallet {
  balance: number
}

export type LedgerType = 'CHARGE' | 'PAYMENT' | 'REFUND' | 'CHARGE_CANCEL'

/** 잔액 원장 */
export interface LedgerEntry {
  id: number
  type: LedgerType
  title: string
  /** 적립 +, 차감 − */
  amount: number
  balanceAfter: number
  createdAt: string
}

/** 충전 승인 실패 사유 */
export type PayFailReason = 'ORDER_NOT_PAYABLE' | 'OUT_OF_STOCK' | 'COUPON_NOT_APPLICABLE' | 'INSUFFICIENT_BALANCE'

/** 충전 승인 응답 */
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

/* ---------------- 타임세일 (이 앱 화면에서는 쓰지 않음) ----------------
 * 디자인 시스템의 타임세일 컴포넌트(SaleBanner, StockBar, LiveFeed, CouponOffer, CouponResultCard)가 쓰는 타입.
 * 타임세일 화면은 이 레포에 없다.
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

/** 쿠폰 받기 버튼 상태 (쿠폰 API 응답 기준). upcoming = 오픈 전, closed = 발급 마감 */
export type CouponClaimStatus = 'available' | 'claiming' | 'claimed' | 'already' | 'soldOut' | 'upcoming' | 'closed'

/* ---------------- 주문·결제 서버 응답 (BE Swagger /v3/api-docs 기준) ----------------
 * 위쪽 "주문"·"결제·잔액" 절의 모델은 백엔드가 생기기 전에 만든 목업용이다.
 * 화면을 연동할 때마다 아래 서버 타입으로 옮기고, 쓰는 곳이 없어진 목업 모델은 지운다.
 * 배송지는 서버에 없다 — 주문서의 배송지는 목업 고정이고 선택 과정이 없다.
 */

/** 주문 상태. EXPIRED는 저장값이 아니라 payable=false인 PENDING으로 나타난다 */
export type OrderStatusResponse = 'PENDING' | 'PAID' | 'CANCELED'

/** GET·POST /api/orders 한 건. 금액은 모두 서버 계산값이라 더하거나 빼지 않는다 */
export interface OrderResponse {
  orderId: number
  status: OrderStatusResponse
  /** 지금 결제할 수 있나. PENDING이어도 유효시간이 지나면 false */
  payable: boolean
  /** 주문서 유효시각 (KST). 표시·기록용 */
  expiresAt: string
  /** 만료까지 남은 초. 카운트다운은 기기 시계 대신 이 값으로 센다 */
  secondsUntilExpire: number
  items: OrderItemResponse[]
  /** 정가 합계 */
  listAmount: number
  /** 상품 자체 할인 */
  productDiscountAmount: number
  /** 상품 합계 (정가 − 상품할인) */
  itemsAmount: number
  /** 쿠폰 할인 */
  discountAmount: number
  shippingAmount: number
  /** 실제로 결제할 금액 */
  totalAmount: number
  paidAt: string | null
  canceledAt: string | null
  createdAt: string
  /** 돈이 오간 결제 수단. 결제 전이거나 실패만 있으면 null (취소된 주문도 기록은 남는다) */
  paidMethod: PayMethod | null
}

/** 주문 시점의 가격 스냅샷. couponHistoryId가 있으면 그 상품에 쿠폰이 붙었다 */
export interface OrderItemResponse {
  productId: number
  productName: string
  imageUrl: string | null
  originalPrice: number
  unitPrice: number
  quantity: number
  lineListAmount: number
  lineAmount: number
  discountAmount: number
  couponHistoryId: number | null
}

/** GET /api/users/me/orders 한 행 */
export interface OrderSummaryResponse {
  orderId: number
  status: OrderStatusResponse
  payable: boolean
  totalAmount: number
  representativeProductName: string
  representativeImageUrl: string | null
  itemCount: number
  expiresAt: string
  createdAt: string
}

/** GET /api/orders/{id}/coupons 한 건. 쓸 수 있는지·얼마 깎이는지를 서버가 판정해 준다 */
export interface OrderCouponResponse {
  couponHistoryId: number
  name: string
  /** 전체 쿠폰이면 null */
  categoryId: number | null
  discountAmount: number
  minOrderAmount: number
  /** 이 주문에서 쿠폰 대상 상품들의 합계 */
  targetAmount: number
  /** 지금 쓸 수 있나 (최소 금액·대상 상품 판정 결과) */
  applicable: boolean
  expectedDiscountAmount: number
  /** 이 주문에 이미 적용돼 있나 */
  applied: boolean
  expiresAt: string
}

/**
 * POST /api/orders/{id}/payments 와 /confirm.
 * 수단에 따라 채워지는 칸이 다르다 — WALLET은 balanceAfter, TOSS 시작은 pgOrderId·orderName.
 */
export interface PaymentResponse {
  paymentId: number
  orderId: number
  method: PayMethod
  status: 'READY' | 'PAID' | 'FAILED' | 'CANCELED'
  amount: number
  /** 잔액 결제 후 남은 잔액 */
  balanceAfter: number | null
  /** 토스에 넘길 주문번호 (우리 orderId가 아니다) */
  pgOrderId: string | null
  orderName: string | null
}

/** POST /api/orders/{id}/cancel. 토스 결제 취소는 잔액을 거치지 않아 balanceAfter가 없다 */
export interface OrderCancelResponse {
  orderId: number
  orderStatus: OrderStatusResponse
  refunded: boolean
  paymentId: number | null
  refundedAmount: number | null
  balanceAfter: number | null
}

/** POST /api/wallet/charges. orderId는 토스에 넘길 주문번호(UUID)다 */
export interface ChargeStartResponse {
  orderId: string
  amount: number
  orderName: string
}

/** POST /api/wallet/charges/{orderId}/confirm */
export interface ChargeConfirmResponse {
  orderId: string
  amount: number
  /** 충전 후 잔액 */
  balance: number
}

/** GET /api/wallet */
export interface WalletResponse {
  balance: number
  updatedAt: string
}

/** GET /api/wallet/ledger 한 건. amount는 적립 +, 차감 − */
export interface LedgerResponse {
  ledgerId: number
  type: LedgerType
  amount: number
  balanceAfter: number
  /** 무엇 때문에 생긴 줄인지 (ORDER | WALLET_CHARGE) */
  refType: string
  refId: number
  createdAt: string
}

/* ---------------- 알림 ---------------- */

/** GET /api/users/me/notifications 한 건. 실시간(SSE)으로 오는 것도 같은 모양이다 */
export interface NotificationResponse {
  notificationId: number
  /** RESTOCK=재입고. 나중에 종류가 늘 수 있다 */
  type: string
  title: string
  message: string
  /** 눌렀을 때 갈 대상. RESTOCK이면 상품 id */
  targetId: number | null
  read: boolean
  /** 받은 시각 (KST) */
  createdAt: string
}
