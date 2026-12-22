/**
 * API 경로를 모아 두는 곳. 경로가 바뀌면 화면을 고치지 않고 이 파일만 고친다.
 * 화면은 이 객체를 직접 쓰지 않고 도메인별 함수(auth.ts · products.ts · search.ts · cart.ts · coupons.ts · notifications.ts)를 부른다.
 *
 * 기준: 백엔드 SonChae 저장소의 컨트롤러 (Swagger http://localhost:8080/swagger-ui.html)
 * 연동됨: 인증·회원, 상품·카테고리, 검색(자동완성·최근·인기), 장바구니, 쿠폰, 알림(재입고)
 * 아직 목업: 주문, 결제, 잔액
 * AI 장보기: 초안 만들기·조회·바꾸기·담기, 알레르기는 연동. [다른 상품]·내역은 백엔드에 없어 목업 (경로는 제안값)
 *
 * API 하나 붙이는 순서
 * 1. 이 파일에 경로를 추가한다. 경로에 값이 들어가면 함수로, 쿼리는 호출할 때 params로 넘긴다.
 * 2. src/types/domain.ts에 응답 타입을 추가한다.
 * 3. src/api/도메인.ts에 호출 함수를 만든다 (http.ts의 http 인스턴스 사용).
 * 4. 그 화면의 `// TODO: … (API 확정 후)` 자리를 실제 호출로 바꾸고 목업 import를 지운다.
 * 5. docs/screen-map.md의 API 열을 채운다.
 */
export const API = {
  auth: {
    kakao: '/api/auth/kakao',
    reissue: '/api/auth/reissue',
    logout: '/api/auth/logout',
  },
  me: '/api/users/me',
  categories: '/api/categories',
  products: {
    list: '/api/products',
    count: '/api/products/count',
    suggestions: '/api/products/suggestions',
    bestSellers: '/api/products/best-sellers',
    detail: (productId: number) => `/api/products/${productId}`,
    restock: (productId: number) => `/api/products/${productId}/restock-subscriptions`,
  },
  popularSearches: '/api/popular-searches',
  recentSearches: '/api/users/me/recent-searches',
  cart: {
    get: '/api/cart',
    items: '/api/cart/items',
    item: (cartItemId: number) => `/api/cart/items/${cartItemId}`,
  },
  coupons: {
    list: '/api/coupons',
    today: '/api/coupons/today',
    stock: (couponId: number) => `/api/coupons/${couponId}/stock`,
    mine: '/api/users/me/coupons',
  },
  orders: {
    create: '/api/orders',
    detail: (orderId: number) => `/api/orders/${orderId}`,
    mine: '/api/users/me/orders',
    cancel: (orderId: number) => `/api/orders/${orderId}/cancel`,
    /** 주문서에서 고를 수 있는 쿠폰 (GET). 적용은 같은 경로에 PUT — 보낸 목록으로 통째로 바뀐다 */
    coupons: (orderId: number) => `/api/orders/${orderId}/coupons`,
    payments: (orderId: number) => `/api/orders/${orderId}/payments`,
    paymentConfirm: (orderId: number) => `/api/orders/${orderId}/payments/confirm`,
  },
  wallet: {
    get: '/api/wallet',
    ledger: '/api/wallet/ledger',
    charges: '/api/wallet/charges',
    /** 충전 확정. orderId는 충전 시작이 돌려준 UUID다 */
    chargeConfirm: (pgOrderId: string) => `/api/wallet/charges/${pgOrderId}/confirm`,
  },
  /** (알레르기) 백엔드 allergen 컨트롤러 */
  allergens: '/api/allergens',
  myAllergens: '/api/users/me/allergens',
  myDiet: '/api/users/me/diet',
  aiCart: {
    drafts: '/api/ai-cart/drafts',
    draft: (draftId: number) => `/api/ai-cart/drafts/${draftId}`,
    commit: (draftId: number) => `/api/ai-cart/drafts/${draftId}/commit`,
    copy: (draftId: number) => `/api/ai-cart/drafts/${draftId}/copy`,
    messages: (draftId: number) => `/api/ai-cart/drafts/${draftId}/messages`,
    /** 재료 하나의 후보 (판정 순서, 커서) */
    candidates: (menuIngredientId: number) => `/api/ai-cart/menu-ingredients/${menuIngredientId}/candidates`,
    /** 메뉴의 재료를 대신하는 완제품·묶음 */
    substitutes: '/api/ai-cart/substitutes',
    /** 내 장바구니 알레르기 검사 */
    cartCheck: '/api/ai-cart/cart-check',
  },
  notifications: {
    list: '/api/users/me/notifications',
    unreadCount: '/api/users/me/notifications/unread-count',
    readAll: '/api/users/me/notifications/read-all',
    read: (notificationId: number) => `/api/users/me/notifications/${notificationId}/read`,
    stream: '/api/users/me/notifications/stream',
    settings: '/api/users/me/notification-settings',
  },
} as const
