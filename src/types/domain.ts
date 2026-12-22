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
  /** 쿠폰 종류 색 (쿠폰함 카드는 노랑 티켓 하나로 보여 줘서 쓰지 않는다) */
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
  /** 총 발급 수량 (선착순 정원). 배너의 "선착순 N명" */
  total?: number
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
  /** 담아 준 AI 장보기 요리 (먼저 담은 요리부터). 직접 담았으면 빈 목록, 둘 이상이면 여러 요리가 같이 쓰는 상품 */
  aiCartMenus: { draftMenuId: number; menuName: string }[]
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
  /** AI 장보기가 담아 준 상품이면 그 요리들 (장바구니의 "채소니가 담은 장바구니" 영역). 직접 담았으면 빈 목록 */
  aiCartMenus: { draftMenuId: number; menuName: string }[]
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
  /** 상품 사진 (주문 응답 items[].imageUrl). 없으면 tone 색 썸네일 */
  imageUrl?: string | null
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
 * 디자인 시스템의 타임세일 컴포넌트(CouponResultCard)가 쓰는 타입.
 * 타임세일 화면은 이 레포에 없다.
 */

export type CouponRequestStatus = 'PENDING' | 'ISSUED' | 'SOLD_OUT' | 'ALREADY_ISSUED'

/* ---------------- 결제 수단 · 쿠폰 받기 ---------------- */

/** 주문서 결제 수단. WALLET = 충전해 둔 잔액(모자라면 만원 단위로 토스 충전), TOSS = 토스 바로 결제(카드·토스페이) */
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
  /** RESTOCK=재입고, AI_CART_DRAFT_READY·AI_CART_DRAFT_FAILED=AI 장보기 준비 끝·실패. 나중에 종류가 늘 수 있다 */
  type: string
  title: string
  message: string
  /** 눌렀을 때 갈 대상. RESTOCK이면 상품 id, AI_CART_* 면 초안 id */
  targetId: number | null
  read: boolean
  /** 받은 시각 (KST) */
  createdAt: string
}

/* ---------------- 알레르기 ---------------- */

/** GET /api/allergens 의 한 종 */
export interface AllergenResponse {
  id: number
  name: string
  /** 상품 표시 의무가 있는지. false 면 원재료로만 거른다 */
  labelRequired: boolean
}

/** GET /api/allergens — 고를 수 있는 알레르기와 묶음 */
export interface AllergensResponse {
  allergens: AllergenResponse[]
  groups: { name: string; allergenIds: number[] }[]
}

/** GET·PUT /api/users/me/allergens */
export interface UserAllergensResponse {
  allergens: AllergenResponse[]
}

/* ---------------- AI 장보기 (초안) ---------------- */

/** PREPARING=처음 보는 메뉴라 계산 중(끝나면 알림), DRAFTING=작성 중, FAILED=준비 실패 */
/** COMMITTED = 장바구니에 담음. 담은 뒤에도 고칠 수 있고 (고치면 DRAFTING) 다시 담을 수 있다 */
export type DraftStatus = 'PREPARING' | 'DRAFTING' | 'FAILED' | 'COMMITTED'
/** READY_MEAL=완제품, PARTIAL=여러 재료를 대신하는 양념·묶음, SINGLE=재료 하나 */
export type DraftItemKind = 'READY_MEAL' | 'PARTIAL' | 'SINGLE'
/** REPRESENTATIVE=대표, MATCH=맞음, AMBIGUOUS=애매(비슷한 요리·기준에서 조금 벗어남) */
export type DraftItemGrade = 'REPRESENTATIVE' | 'MATCH' | 'AMBIGUOUS'
/** REQUIRED=필수, PREFERENCE=취향(처음엔 안 담음), BASIC_SEASONING=기본 조미료(처음엔 안 담음) */
export type DraftIngredientType = 'REQUIRED' | 'PREFERENCE' | 'BASIC_SEASONING'
/** AUTO=서버가 채움, DIY=재료 하나짜리만, PINNED=고른 상품, HOME=집에 있음, OFF=안 담음 */
/** OFF = 따로 안 삼 (취향·조미료의 처음 상태, ✕·바꾸기로 빠짐), EXCLUDED = 빼 달라고 함 (이 재료가 든 완제품·묶음도 안 쓴다) */
export type DraftSlotState = 'AUTO' | 'DIY' | 'PINNED' | 'HOME' | 'OFF' | 'EXCLUDED'
export type DraftNoticeType =
  | 'MISSING_INGREDIENT'
  | 'READY_MEAL'
  | 'READY_MEAL_ABSENT'
  | 'PARTIAL'
  | 'SIMILAR_DISH'
  | 'CONTAINED'
  | 'REMOVED_PINNED'
  | 'PREFERENCE_OFF'
  | 'BASIC_SEASONING'
  | 'AT_HOME'
  | 'EXCLUDED'
  | 'LOW_CALORIE'

/** 메뉴에 필요한 재료 한 칸 */
export interface DraftIngredientResponse {
  /** 변경 요청에 쓰는 칸 id */
  slotId: number
  /** 재료 후보 API 에 쓰는 id. 재료 목록이 다시 만들어졌으면 null */
  menuIngredientId: number | null
  ingredient: string
  type: DraftIngredientType
  /** 이 요리에 맞는 상품 형태. 없으면 null */
  criteria: string | null
  state: DraftSlotState
}

/** 담긴 상품 하나 */
export interface DraftItemResponse {
  productId: number
  name: string
  /** 100g(ml)당 열량 kcal. 영양성분에서 읽지 못하면 null */
  kcalPer100?: number | null
  /** 정가 */
  price: number
  /** 실제 판매가 (할인 중이면 할인가) */
  salePrice: number
  /** 할인 중이 아니면 null */
  discountRate: number | null
  imageUrl: string | null
  capacity: string | null
  kind: DraftItemKind
  /** 사용자가 고른 상품 (다시 계산해도 안 바뀐다) */
  pinned: boolean
  quantity: number
  /** 이 상품이 완전히 대신하는 칸 */
  slotIds: number[]
  grade: DraftItemGrade | null
  /** 대신할 상품이 원래 무슨 요리용인지. 없으면 null */
  originalDish: string | null
  /** 들어 있지만 따로 담는 칸 (빼도 된다) */
  containedSlotIds: number[]
}

/**
 * 이 요리의 완제품 하나. 자동으로 담기지 않고, 사용자가 [담기] 를 누르면 재료와 따로 더 담긴다 (ADD_READY_MEAL).
 * ingredients 는 참고용 판정이다 — 이 값으로 재료를 빼지 않는다
 */
export interface DraftReadyMeal {
  productId: number
  name: string
  price: number
  salePrice: number
  discountRate: number | null
  imageUrl: string | null
  capacity: string | null
  /** 이 상품에 들어 있는 이 요리의 재료 이름 */
  ingredients: string[]
  /** 이미 이 장바구니에 담겼는지 */
  inDraft: boolean
  /** 100g(ml)당 열량 kcal. 영양성분에서 읽지 못하면 null */
  kcalPer100?: number | null
}

export interface DraftMenuResponse {
  draftMenuId: number
  menuName: string
  /** 예전 값 (완제품 자동 담기). 지금은 완제품을 자동으로 담지 않아 화면에서 쓰지 않는다 */
  readyMealAllowed: boolean
  /** 이 요리의 담을 수 있는 완제품. 비어 있으면 [완제품 살펴보기] 를 그리지 않는다 */
  readyMeals: DraftReadyMeal[]
  /** 준비 중이면 빈 목록 */
  ingredients: DraftIngredientResponse[]
  items: DraftItemResponse[]
  /** 덮어야 하는데 담을 상품이 없는 칸 */
  uncoveredSlotIds: number[]
  /** uncoveredSlotIds 의 칸마다 못 담은 이유 (화면은 "빠진 재료" 한 줄씩) */
  missingSlots: DraftMissingSlot[]
}

/** 담지 못한 칸과 이유. 상품이 없음(NOT_IN_CATALOG·NO_FIT·AVAILABLE) / 품절 / 알레르기가 든 상품뿐 / 표시가 없는 상품뿐 */
export interface DraftMissingSlot {
  slotId: number
  status: 'AVAILABLE' | 'NOT_IN_CATALOG' | 'NO_FIT' | 'OUT_OF_STOCK' | 'ALL_EXCLUDED_BY_ALLERGY' | 'NEEDS_CONFIRMATION' | 'ALL_EXCLUDED_BY_REQUEST'
  /** 알레르기 표시가 없어 뺀 상품 수 */
  unconfirmedCount: number
}

/** 서버가 만든 안내 문장. 그대로 보여 준다 */
export interface DraftNoticeResponse {
  type: DraftNoticeType
  /** 메뉴와 상관없으면 null */
  draftMenuId: number | null
  slotIds: number[]
  productId: number | null
  text: string
}

/** GET·PATCH /api/ai-cart/drafts/{draftId} */
export interface DraftResponse {
  draftId: number
  status: DraftStatus
  /** 다음 변경·담기 요청에 보낼 버전 */
  version: number
  /** 이 대화에 적용한 알레르기 id (이름은 GET /api/allergens) */
  allergenIds: number[]
  /** 열량 낮게 (다이어트 중). 켜면 같은 재료의 상품 중 100g당 열량 표시가 낮은 쪽을 고른다 (SET_LOW_CALORIE) */
  lowCalorie: boolean
  /** 이 초안으로 결제한 주문 id (GET 응답에만). 있으면 결제된 초안 — 바꾸기·대화·담기는 409 AICART409-DRAFT_PAID, 바꾸려면 복제한다 */
  paidOrderId?: number | null
  menus: DraftMenuResponse[]
  notices: DraftNoticeResponse[]
  /** 이번 변경에서 알레르기·품절로 뺀 고정 상품 (변경 응답에서만) */
  removedPinnedProductIds: number[]
  /** 이번 변경에서 빠진 상품과 이유 (변경 응답에서만) */
  removedItems: DraftRemovedItem[]
  /** 이번 변경에서 새로 담긴 상품 id (변경 응답에서만) */
  addedProductIds: number[]
}

/** REQUESTED=사용자가 뺌, SWAPPED=다른 상품으로 바꿈, ALLERGY, OUT_OF_STOCK, DIY=직접 할 재료를 품음, REBUILT=완제품 켜기·끄기로 다시 꾸림 */
export type DraftRemovalReason = 'REQUESTED' | 'SWAPPED' | 'ALLERGY' | 'UNCONFIRMED' | 'OUT_OF_STOCK' | 'DIY' | 'REBUILT'

/** 이번 변경에서 빠진 상품 하나 */
export interface DraftRemovedItem {
  draftMenuId: number
  productId: number
  name: string | null
  reason: DraftRemovalReason
}

/** POST /api/ai-cart/drafts (201) */
export interface DraftCreateResponse {
  draft: DraftResponse
  /** 문장에서 찾은 알레르기. 적용하지 않고 선택 화면에 미리 체크만 한다 */
  suggestedAllergenIds: number[]
  /** 23종에 없어 거를 수 없는 알레르기 이름 */
  unsupportedAllergies: string[]
}

/** PATCH 의 changes 한 건 (순서대로 적용) */
export type DraftChange =
  | { type: 'SET_SLOT_STATE'; slotId: number; state: Exclude<DraftSlotState, 'PINNED'> }
  | { type: 'SET_READY_MEAL_ALLOWED'; draftMenuId: number; allowed: boolean }
  /** confirmUnlabeled: 알레르기 표시가 없는 상품을 사용자가 직접 확인하고 고름 ([재료 직접 고르기]) */
  | { type: 'PIN'; slotId: number; productId: number; confirmUnlabeled?: boolean }
  | { type: 'UNPIN'; slotId: number }
  | { type: 'REMOVE_ITEM'; productId: number }
  /** 완제품을 재료와 따로 더 담는다 (재료는 그대로) */
  | { type: 'ADD_READY_MEAL'; draftMenuId: number; productId: number }
  | { type: 'RESET_MENU'; draftMenuId: number }
  /** 열량 낮게 (다이어트 중) 켜기·끄기 */
  | { type: 'SET_LOW_CALORIE'; lowCalorie: boolean }
  | { type: 'SET_ALLERGIES'; allergenIds: number[] }
  /** 요리의 재료 목록에 없는 재료 칸을 더한다 (대화가 돌려준 확인 후 적용할 변경에 올 수 있다) */
  | { type: 'ADD_INGREDIENT'; draftMenuId: number; ingredient: string }

/** 재료 후보·대신하는 상품 API 가 공통으로 주는 상품 값 */
interface AiCartProductBase {
  productId: number
  name: string
  /** 정가 */
  price: number
  /** 실제 판매가 (할인 중이면 할인가) */
  salePrice: number
  /** 할인 중이 아니면 null */
  discountRate: number | null
  imageUrl: string | null
  capacity: string | null
  /** 100g(ml)당 열량 kcal. 영양성분에서 읽지 못하면 null */
  kcalPer100?: number | null
}

/** 대화에서 LLM 이 고른 동작 (서버가 할 수 있는 것만) */
export type ChatActionType =
  | 'EXCLUDE'
  | 'HAVE'
  | 'INCLUDE'
  | 'READY_MEAL'
  | 'COOK_MYSELF'
  | 'RESET'
  | 'LOW_CALORIE'
  | 'NORMAL_CALORIE'
  | 'ALLERGY'
  | 'ALTERNATIVES'
  | 'BY_INGREDIENT'
  | 'PAY'
  | 'NEW_MENU'
  | 'UNSUPPORTED'
/** APPLIED 적용함 · PROPOSED 확인 후 적용 · UNCHANGED 이미 그렇게 돼 있음 · NOT_FOUND 대상 없음 · INFO 장바구니를 안 바꾸는 동작 */
/** NO_PRODUCT: 넣어 달라고 한 재료의 칸은 더했지만 담을 상품이 없다 (빠진 재료에 보인다) */
export type ChatActionStatus = 'APPLIED' | 'PROPOSED' | 'UNCHANGED' | 'NOT_FOUND' | 'NO_PRODUCT' | 'INFO'

/** 대화 동작 하나의 처리 결과 */
export interface ChatActionResult {
  type: ChatActionType
  status: ChatActionStatus
  /** 찾은 대상: 재료 이름 · 알레르기 이름 (23종) · 요리 이름 */
  targets: string[]
  /** 찾지 못한 대상 (ALLERGY 면 23종에 없어 거를 수 없는 이름) */
  missing: string[]
  /** ALTERNATIVES·BY_INGREDIENT 면 화면이 열 칸 id */
  slotId: number | null
}

/** 대화로 결제를 말했을 때 금액 (쿠폰 전. 실제 금액은 주문서) */
export interface ChatPaymentResponse {
  balance: number
  itemsAmount: number
  shippingFee: number
  totalAmount: number
  /** 모자란 금액 (충전할 만큼). 넉넉하면 0 */
  shortfall: number
}

/** POST /api/ai-cart/drafts/{draftId}/messages. 답 문장은 화면이 actions 로 만든다 */
export interface ChatReplyResponse {
  /** 고른 동작과 처리 결과 (비었으면 할 수 있는 일을 안내) */
  actions: ChatActionResult[]
  /** 바로 적용했으면 바뀐 초안, 아니면 null */
  draft: DraftResponse | null
  /** 물어봐야 할 때 확인 후 그대로 PATCH 할 변경 (아니면 빈 목록) */
  pendingChanges: DraftChange[]
  /** 완제품으로 바꿀 때 빠질 직접 고른 상품 수 */
  pinnedCount: number
  /** PAY 면 지갑 잔액·필요한 금액, 아니면 null */
  payment: ChatPaymentResponse | null
  /** 고를 동작이 없는 말(질문·잡담·할 수 없는 요청)에 LLM 이 장바구니를 조회해 쓴 답. 있으면 이 문장을 보여 준다. 없으면 null */
  answer: string | null
}

/** GET /api/ai-cart/menu-ingredients/{menuIngredientId}/candidates 의 후보 한 건 */
export interface IngredientCandidateResponse extends AiCartProductBase {
  /** 주원료 함량 %. 원재료에 없으면 null */
  mainIngredientRatio: number | null
}

/**
 * 재료 하나의 후보. 판정 순서(대표 → 맞음 → 애매)이고 알레르기·품절은 빠져 있다.
 * status: AVAILABLE | NOT_IN_CATALOG | NO_FIT | OUT_OF_STOCK | ALL_EXCLUDED_BY_ALLERGY | NEEDS_CONFIRMATION | ALL_EXCLUDED_BY_REQUEST
 */
export interface IngredientCandidatesResponse {
  status: string
  appliedAllergies: string[]
  unsupportedAllergies: string[]
  /** 알레르기 표시가 없어 "확인 필요"로 뺀 상품 수 */
  unconfirmedCount: number
  candidates: CursorPage<IngredientCandidateResponse>
}

/** GET /api/ai-cart/substitutes 의 상품 한 건 (여러 재료를 대신하는 상품) */
export interface SubstituteProductResponse extends AiCartProductBase {
  /** 대신하는 메뉴 재료 id (= 초안 재료의 menuIngredientId) */
  coveredIngredientIds: number[]
  coveredIngredients: string[]
  /** 들어 있지만 따로 담는 재료 id */
  containedIngredientIds: number[]
  containedIngredients: string[]
  menuFit: 'MATCH' | 'AMBIGUOUS'
}

/** 메뉴의 재료를 대신하는 상품. 알레르기·품절·확인 필요는 빠져 있다 */
export interface SubstitutesResponse {
  appliedAllergies: string[]
  unsupportedAllergies: string[]
  unconfirmedCount: number
  /** 완제품: 이 상품으로 요리가 된다 */
  readyMeals: SubstituteProductResponse[]
  /** 일부: 재료 두 가지 이상을 대신하는 양념·재료 묶음 */
  partials: SubstituteProductResponse[]
}

/**
 * 상품 시트의 "대신 담을 수 있는 상품" 한 건. 화면용 값이다:
 * 재료 상품은 재료 후보 API, 완제품·묶음은 대신하는 상품 API 응답을 이 모양으로 바꾼다 (api/aiCart.ts).
 */
export interface DraftAlternative extends AiCartProductBase {
  kind: DraftItemKind
  /** 이 상품이 대신하는 칸 (PIN 에 보낼 칸은 이 중 하나) */
  slotIds: number[]
  /** 지금 초안에 담긴 상품인지 */
  current: boolean
  /** 주원료 함량(%) — 재료 후보에만 있다 (함량 높음 정렬) */
  mainIngredientRatio?: number | null
}

/**
 * AI 장보기 내역 한 건 — **백엔드에 아직 없는 API (가정)**.
 * 제안: GET /api/ai-cart/drafts?cursor= — DRAFTING·COMMITTED·PREPARING 만, FAILED 는 숨김
 */
/** 장바구니 상품 하나에서 걸린 내 알레르기와 근거 (GET /api/ai-cart/cart-check) */
export interface CartAllergyMatch {
  allergen: string
  /** LABEL 알레르기 표시에 적힘 | RAW 표시엔 없고 원재료에 있음 */
  source: 'LABEL' | 'RAW'
  keyword: string
}

/** 장바구니 상품 하나의 알레르기 판정 */
export interface CartAllergyItem {
  cartItemId: number
  productId: number
  productName: string
  /** PRESENT 들어 있음 | ABSENT 표시가 있고 안 걸림 | UNCONFIRMED 표시가 없어 확인 필요 */
  verdict: 'PRESENT' | 'ABSENT' | 'UNCONFIRMED'
  /** PRESENT 일 때만 */
  matches: CartAllergyMatch[]
}

/** 내 장바구니 알레르기 검사 (GET /api/ai-cart/cart-check?cartItemIds=&allergenIds=). LLM 없음. 고른 상품만, 고른 알레르기로 검사할 수 있다 (없으면 전부·내 정보) */
export interface CartAllergyCheckResponse {
  /** 검사 기준 (고른 알레르기, 없으면 내가 저장한 알레르기). 비면 검사하지 않았다 */
  allergens: string[]
  items: CartAllergyItem[]
}

export interface DraftHistoryItem {
  draftId: number
  status: 'PREPARING' | 'DRAFTING' | 'COMMITTED'
  /** 요청 문장. 2026-12-21 전에 만든 초안은 null (메뉴 이름으로 대신) */
  message: string | null
  menuNames: string[]
  itemCount: number
  /** 담긴 상품 판매가 합 (표시용) */
  amount: number
  /** 만든 시각 (KST) */
  createdAt: string
  /** 이 초안으로 결제한 주문 id. 없으면 결제 전 */
  paidOrderId?: number | null
}
