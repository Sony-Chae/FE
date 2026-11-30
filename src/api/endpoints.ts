/**
 * 화면에서 부르는 API 경로 모음. 경로가 바뀌면 여기만 고친다.
 *
 * 원칙
 * - 사용자 ID는 URL·쿼리에 넣지 않는다. 서버가 토큰에서 꺼낸다 (/api/orders, /api/cart, /api/wallet).
 * - 금액은 서버가 계산한다. 프론트는 orderId·수량·쿠폰 ID만 보내고, 응답의 amounts를 그대로 표시한다.
 * - 결제·주문 생성은 Idempotency-Key 헤더(시도마다 새 UUID)를 붙인다.
 *
 * 담당 표시: (나) 결제·주문·장바구니·재고·피드/순위 / (상품)(쿠폰)(회원) 다른 담당
 * 명세: Notion > API 명세서
 */
export const API = {
  /** (회원) */
  auth: {
    kakaoStart: '/oauth2/authorization/kakao',
    refresh: '/auth/refresh',
  },
  /** (회원) */
  users: {
    me: '/users/me',
    addresses: '/users/me/addresses',
  },
  /** (상품) 카테고리·할인 상품, 60초 캐시 */
  home: '/api/home',
  /** (상품) */
  products: {
    detail: (id: number) => `/api/products/${id}`,
    /** (보류) 동시 조회수: 팀 합의 전이라 화면에서 쓰지 않음 */
    viewersHeartbeat: (id: number) => `/api/products/${id}/viewers/heartbeat`,
  },
  /** (나) 피드/순위 */
  rankings: {
    /** ?days=3&size=5 */
    bestSellers: '/api/rankings/best-sellers',
  },
  /** (나) 재고 */
  stocks: {
    /** ?productIds=101,205 */
    list: '/api/stocks',
    restockAlerts: (productId: number) => `/api/stocks/${productId}/restock-alerts`,
    myRestockAlerts: '/api/restock-alerts',
  },
  /** (쿠폰) */
  coupons: {
    mine: '/coupons/me',
    /** POST {items, totalAmount} → 사용 가능/불가 + 사유 */
    applicable: '/api/coupons/applicable',
    /** (쿠폰 담당, 경로 가정) 상품 상세 쿠폰 받기 */
    claim: (promoId: number) => `/api/coupons/${promoId}/claim`,
  },
  /** (나) 장바구니 */
  cart: {
    get: '/api/cart',
    items: '/api/cart/items',
    item: (cartItemId: number) => `/api/cart/items/${cartItemId}`,
  },
  /** (나) 주문 */
  orders: {
    /** POST 생성 / GET 내 목록 (?status=&cursor=&size=) */
    root: '/api/orders',
    detail: (id: number) => `/api/orders/${id}`,
    coupon: (id: number) => `/api/orders/${id}/coupon`,
    address: (id: number) => `/api/orders/${id}/address`,
    cancel: (id: number) => `/api/orders/${id}/cancel`,
    /** 잔액 결제. 409 INSUFFICIENT_BALANCE면 data.shortfall */
    pay: (id: number) => `/api/orders/${id}/pay`,
    /**
     * (나, 명세 추가 예정) 토스 바로 결제 준비 → tossOrderId·amount 응답 → 토스 결제창.
     * successUrl에서 tossConfirm을 부르면 서버가 재고·쿠폰을 먼저 처리(PAYING)한 뒤 토스 승인을 요청한다.
     */
    tossPrepare: (id: number) => `/api/orders/${id}/toss`,
    tossConfirm: '/api/payments/toss/confirm',
  },
  /** (나) 잔액 */
  wallet: {
    get: '/api/wallet',
    /** ?cursor=&size=20 */
    ledger: '/api/wallet/ledger',
  },
  /** (나) 충전 (토스페이먼츠) */
  charges: {
    /** POST {amount, purpose: DIRECT | ORDER, orderId?} → tossOrderId */
    create: '/api/charges',
    /** successUrl 페이지에서 POST {paymentKey, orderId, amount} */
    confirm: '/api/charges/confirm',
  },
} as const

/** 토스 결제창이 돌아올 우리 페이지 (router와 맞춘다) */
export const TOSS_RETURN = {
  successUrl: '/charges/success',
  failUrl: '/charges/fail',
} as const
