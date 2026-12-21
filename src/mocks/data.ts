/**
 * 목업 데이터 — API 연결 전 화면 뼈대용. 금액은 캔버스(디자인 v2) 예시와 맞춰 두었다.
 * 실제 연동 시 페이지에서 API 호출로 교체하고 이 파일 import를 지운다.
 */
import type {
  Address,
  AllergenResponse,
  ApplicableCoupon,
  CartItem,
  Category,
  Coupon,
  CouponPromo,
  DraftAlternative,
  DraftCreateResponse,
  DraftHistoryItem,
  DraftIngredientResponse,
  DraftItemResponse,
  DraftResponse,
  LedgerEntry,
  LiveFeedItem,
  OrderDetail,
  OrderStep,
  OrderSummary,
  ProductDetail,
  ProductSummary,
  RankingItem,
  UnavailableCoupon,
  Wallet,
} from '@/types/domain'

const inMinutes = (m: number) => new Date(Date.now() + m * 60_000).toISOString()
const endOfToday = () => {
  const d = new Date()
  d.setHours(23, 59, 59, 0)
  return d.toISOString()
}

export { won } from '@/utils/format'

/* ---------------- 상품 ---------------- */

export const categories: Category[] = [
  { key: 'veg', name: '채소', short: '채소', tone: 'green' },
  { key: 'fruit', name: '과일', short: '과일', tone: 'red' },
  { key: 'meat', name: '정육·계란', short: '정육', tone: 'orange' },
  { key: 'fish', name: '수산', short: '수산', tone: 'blue' },
  { key: 'dairy', name: '우유·유제품', short: '유제품', tone: 'neutral' },
  { key: 'drink', name: '생수·음료', short: '음료', tone: 'blue' },
  { key: 'ready', name: '간편식', short: '간편', tone: 'yellow' },
  { key: 'life', name: '생활용품', short: '생활', tone: 'purple' },
]

export const products: Record<string, ProductSummary> = {
  tomato: { id: 101, name: '유기농 방울토마토 500g', tone: 'red', originalPrice: 9000, salePrice: 8000, discountRate: 11 },
  yogurt: { id: 205, name: '그릭요거트 플레인 450g', tone: 'blue', originalPrice: 10000, salePrice: 8000, discountRate: 20 },
  apple: { id: 310, name: '제철 사과 1.5kg', tone: 'orange', originalPrice: 8000, salePrice: 8000 },
  hallabong: { id: 330, name: '제주 한라봉 2kg', tone: 'yellow', originalPrice: 19900, salePrice: 19900 },
  egg: { id: 120, name: '국산 계란 30구', tone: 'yellow', originalPrice: 9900, salePrice: 9900 },
  water: { id: 401, name: '생수 2L × 12병', tone: 'blue', originalPrice: 5980, salePrice: 5980 },
  salmon: { id: 150, name: '노르웨이 생연어 400g', tone: 'orange', originalPrice: 19900, salePrice: 14900, discountRate: 25 },
}

export const deals: ProductSummary[] = [products.tomato!, products.yogurt!, products.salmon!]

export const productDetail: ProductDetail = {
  ...products.tomato!,
  description: '당도 높은 유기농 방울토마토를 아침에 수확해 바로 보내드려요. 씻어서 바로 드셔도 좋아요.',
  origin: '국산 (충남 부여)',
  deliveryLabel: '내일 아침 7시 전 도착 · 밤 11시 전 주문 시',
}

/* ---------------- 피드/순위 ---------------- */

export const bestSellers: RankingItem[] = [
  { rank: 1, product: products.tomato!, soldCount: 1284 },
  { rank: 2, product: products.egg!, soldCount: 1102 },
  { rank: 3, product: products.apple!, soldCount: 876 },
  { rank: 4, product: products.yogurt!, soldCount: 731 },
  { rank: 5, product: products.water!, soldCount: 690 },
]

/* ---------------- 쿠폰 ---------------- */

export const couponPromos: CouponPromo[] = [
  { id: 1, tag: '오늘만 · 자정까지', title: '장보기 쿠폰\n지금 받아 가세요', amount: 3000, condition: '2만원 이상', endsAt: endOfToday() },
  { id: 2, tag: '오늘만 · 자정까지', title: '채소·과일 담으면\n바로 할인', amount: 2000, condition: '채소·과일 1만원↑', endsAt: endOfToday() },
  { id: 3, tag: '이번 주 · 일요일까지', title: '첫 주문이라면\n꼭 받아 가세요', amount: 3000, condition: '첫 주문', endsAt: inMinutes(60 * 24 * 3) },
]

export const coupons: Coupon[] = [
  { id: 77, amount: 3000, title: '첫 주문 감사 쿠폰', condition: '20,000원 이상 주문 시', expiresLabel: '12월 31일까지', status: 'AVAILABLE', tone: 'info' },
  { id: 78, amount: 2000, title: '채소·과일 장보기 쿠폰', condition: '채소·과일 10,000원 이상', expiresLabel: '12월 15일까지', status: 'AVAILABLE', tone: 'brand' },
  { id: 60, amount: 5000, title: '가을 장보기 쿠폰', condition: '40,000원 이상 주문 시', expiresLabel: '11.20 만료', status: 'EXPIRED', tone: 'info' },
]

export const applicableCoupons: ApplicableCoupon[] = [
  { userCouponId: 77, name: '첫 주문 감사 쿠폰', discountAmount: 3000, condition: '20,000원 이상', expiresLabel: '12월 31일까지' },
  { userCouponId: 78, name: '채소·과일 장보기 쿠폰', discountAmount: 2000, condition: '10,000원 이상', expiresLabel: '12월 15일까지' },
]

export const unavailableCoupons: UnavailableCoupon[] = [
  { userCouponId: 80, name: '정육 기획전 쿠폰', discountAmount: 10000, reason: '50,000원 이상 주문 시 사용 가능' },
]

/* ---------------- 회원 ---------------- */

export const addresses: Address[] = [
  { id: 3, label: '집', line: '[도로명 주소] · [받는 분]', isDefault: true },
  { id: 5, label: '회사', line: '[도로명 주소] · [받는 분]', isDefault: false },
  { id: 6, label: '부모님 댁', line: '[도로명 주소] · [받는 분]', isDefault: false },
]

/* ---------------- 장바구니 ---------------- */

/** Storybook용. 화면은 stores/cart.ts를 쓴다 */
export const cartItems: CartItem[] = [
  { cartItemId: 11, product: products.tomato!, quantity: 1, lineAmount: 8000, stockQuantity: 50, stockStatus: 'SUFFICIENT', aiCartMenus: [] },
  { cartItemId: 12, product: products.yogurt!, quantity: 1, lineAmount: 8000, stockQuantity: 50, stockStatus: 'SUFFICIENT', aiCartMenus: [] },
  { cartItemId: 13, product: products.apple!, quantity: 1, lineAmount: 8000, stockQuantity: 50, stockStatus: 'SUFFICIENT', aiCartMenus: [] },
  { cartItemId: 14, product: products.hallabong!, quantity: 1, lineAmount: 19900, stockQuantity: 0, stockStatus: 'SOLD_OUT', aiCartMenus: [] },
]

/* ---------------- 주문 ---------------- */

/** O1 주문서 (쿠폰 적용, 잔액 부족) */
export const checkoutOrder: OrderDetail = {
  orderId: 48213,
  status: 'PENDING_PAYMENT',
  items: [
    { productId: 101, name: '유기농 방울토마토 500g', tone: 'red', quantity: 1, originalPrice: 9000, salePrice: 8000, lineAmount: 8000 },
    { productId: 205, name: '그릭요거트 플레인 450g', tone: 'blue', quantity: 1, originalPrice: 10000, salePrice: 8000, lineAmount: 8000 },
    { productId: 310, name: '제철 사과 1.5kg', tone: 'orange', quantity: 1, originalPrice: 8000, salePrice: 8000, lineAmount: 8000 },
  ],
  address: { addressId: 3, label: '집', line: '[받는 분] · [도로명 주소]' },
  amounts: { originalTotal: 27000, productDiscount: 3000, couponDiscount: 3000, shippingFee: 0, totalAmount: 21000 },
  appliedCoupon: { userCouponId: 77, name: '첫 주문 감사', discountAmount: 3000 },
  availableCouponCount: 2,
  expiresAt: inMinutes(30),
  createdAt: '2026-11-29T15:00:00+09:00',
  paidAt: null,
}

/** 09 주문 상세 (결제 완료) */
export const paidOrder: OrderDetail = {
  ...checkoutOrder,
  status: 'PAID',
  paidAt: '2026-11-29T15:02:00+09:00',
  chargedAmount: 9000,
}

export const orderSteps: OrderStep[] = [
  { label: '결제 완료', time: '15:02', done: true },
  { label: '배송 준비', time: '오늘 밤', done: false },
  { label: '배송 중', time: '내일 새벽', done: false },
  { label: '도착', time: '7시 전', done: false },
]

export const orders: OrderSummary[] = [
  { orderId: 48213, status: 'PAID', title: '유기농 방울토마토 500g 외 2건', thumbnail: { name: '유기농 방울토마토', tone: 'red' }, totalAmount: 21000, note: '쿠폰 3,000원 사용', createdAt: '11.29 15:00' },
  { orderId: 47890, status: 'PAID', deliveryStatus: 'DELIVERED', title: '생수 2L × 12병 외 1건', thumbnail: { name: '생수', tone: 'blue' }, totalAmount: 14880, createdAt: '11.26 21:12' },
  { orderId: 47102, status: 'CANCELED', title: '제철 사과 1.5kg', thumbnail: { name: '사과', tone: 'orange' }, totalAmount: 8000, note: '잔액으로 환불 완료', createdAt: '11.24 08:40' },
]

/* ---------------- 잔액 ---------------- */

/** P1 잔액 부족 예시 */
export const walletShort: Wallet = { balance: 12000 }
/** P5 잔액 충분 예시 */
export const walletEnough: Wallet = { balance: 25000 }

export const ledger: LedgerEntry[] = [
  { id: 4, type: 'PAYMENT', title: '주문 48213 결제', amount: -21000, balanceAfter: 0, createdAt: '11.29 15:02' },
  { id: 3, type: 'CHARGE', title: '토스 충전 (주문 부족분)', amount: 9000, balanceAfter: 21000, createdAt: '11.29 15:02' },
  { id: 2, type: 'REFUND', title: '주문 47102 취소', amount: 8000, balanceAfter: 12000, createdAt: '11.24 09:10' },
  { id: 1, type: 'CHARGE', title: '토스 충전', amount: 20000, balanceAfter: 4000, createdAt: '11.20 19:58' },
]

export const chargeOptions = [10000, 30000, 50000]

/* ---------------- 타임세일 컴포넌트 스토리용 ---------------- */

export const liveFeed: LiveFeedItem[] = [
  { id: 1, region: '망원동', text: '한우 등심 1개 구매', ago: '방금' },
  { id: 2, region: '서교동', text: '한우 등심 1개 구매', ago: '2초 전' },
]

/* ---------------- AI 장보기 (초안) ---------------- */

const budaeIngredients: DraftIngredientResponse[] = [
  { slotId: 101, menuIngredientId: 11, ingredient: '햄', type: 'REQUIRED', criteria: '부대찌개용 햄·스팸류', state: 'AUTO' },
  { slotId: 102, menuIngredientId: 12, ingredient: '소시지', type: 'REQUIRED', criteria: null, state: 'AUTO' },
  { slotId: 103, menuIngredientId: 13, ingredient: '고추장', type: 'REQUIRED', criteria: null, state: 'AUTO' },
  { slotId: 104, menuIngredientId: 14, ingredient: '고춧가루', type: 'REQUIRED', criteria: null, state: 'AUTO' },
  { slotId: 105, menuIngredientId: 15, ingredient: '김치', type: 'REQUIRED', criteria: '찌개용 익은 김치', state: 'AUTO' },
  { slotId: 106, menuIngredientId: 16, ingredient: '대파', type: 'REQUIRED', criteria: null, state: 'AUTO' },
  { slotId: 107, menuIngredientId: 17, ingredient: '두부', type: 'REQUIRED', criteria: '찌개용 두부', state: 'AUTO' },
  { slotId: 108, menuIngredientId: 18, ingredient: '라면사리', type: 'PREFERENCE', criteria: null, state: 'OFF' },
  { slotId: 109, menuIngredientId: 19, ingredient: '슬라이스치즈', type: 'PREFERENCE', criteria: null, state: 'OFF' },
  { slotId: 110, menuIngredientId: 20, ingredient: '간장', type: 'BASIC_SEASONING', criteria: null, state: 'OFF' },
]

const item = (v: Partial<DraftItemResponse> & Pick<DraftItemResponse, 'productId' | 'name' | 'price'>): DraftItemResponse => ({
  salePrice: v.price,
  discountRate: null,
  imageUrl: null,
  capacity: null,
  kind: 'SINGLE',
  pinned: false,
  quantity: 1,
  slotIds: [],
  grade: 'MATCH',
  originalDish: null,
  containedSlotIds: [],
  ...v,
})

export const draftItemsMock: DraftItemResponse[] = [
  item({ productId: 501, name: '모듬햄', price: 3580, capacity: '300g', kind: 'PARTIAL', slotIds: [101, 102], containedSlotIds: [103] }),
  item({ productId: 502, name: '전골양념', price: 3980, capacity: '200g', kind: 'PARTIAL', slotIds: [103, 104] }),
  item({ productId: 503, name: '볶음용 김치', price: 5900, salePrice: 4720, discountRate: 20, capacity: '500g', slotIds: [105], grade: 'REPRESENTATIVE' }),
  item({ productId: 504, name: '대파', price: 2190, capacity: '1단', slotIds: [106] }),
]

/** 부대찌개 — 묶음 상품 2개 + 재료 2개, 두부 못 찾음, 취향·기본 조미료 안 담음 */
export const draftMock: DraftResponse = {
  draftId: 31,
  status: 'DRAFTING',
  version: 3,
  allergenIds: [2, 5],
  lowCalorie: false,
  menus: [
    {
      draftMenuId: 41,
      menuName: '부대찌개',
      readyMealAllowed: true, readyMeals: [],
      ingredients: budaeIngredients,
      items: draftItemsMock,
      uncoveredSlotIds: [107],
      missingSlots: [{ slotId: 107, status: 'NOT_IN_CATALOG', unconfirmedCount: 0 }],
    },
  ],
  notices: [
    { type: 'MISSING_INGREDIENT', draftMenuId: 41, slotIds: [107], productId: null, text: '두부는 맞는 상품을 찾지 못했어요.' },
    { type: 'PARTIAL', draftMenuId: 41, slotIds: [101, 102], productId: 501, text: '햄·소시지는 모듬햄 하나로 담았어요.' },
    { type: 'PARTIAL', draftMenuId: 41, slotIds: [103, 104], productId: 502, text: '고추장·고춧가루는 전골양념 하나로 담았어요.' },
    { type: 'CONTAINED', draftMenuId: 41, slotIds: [103], productId: 501, text: '고추장은 모듬햄에 들어 있어서 빼도 돼요.' },
    { type: 'PREFERENCE_OFF', draftMenuId: 41, slotIds: [108, 109], productId: null, text: '라면사리·슬라이스치즈는 취향 재료라 담지 않았어요. 넣고 싶은 걸 골라 주세요.' },
    { type: 'BASIC_SEASONING', draftMenuId: 41, slotIds: [110], productId: null, text: '간장은 담지 않았어요. 집에 없으면 추가해 주세요.' },
  ],
  removedPinnedProductIds: [],
  removedItems: [],
  addedProductIds: [],
}

/** 완제품 하나로 담은 초안 (바꾸기 후, 고정 상품 하나를 뺐다) */
export const draftReadyMealMock: DraftResponse = {
  ...draftMock,
  version: 4,
  menus: [
    {
      ...draftMock.menus[0]!,
      items: [
        item({ productId: 601, name: '부대찌개밀키트 2인', price: 12900, capacity: '900g', kind: 'READY_MEAL', slotIds: [101, 102, 103, 104, 105, 106, 107] }),
      ],
      uncoveredSlotIds: [],
      missingSlots: [],
    },
  ],
  notices: [
    { type: 'REMOVED_PINNED', draftMenuId: null, slotIds: [101], productId: 505, text: '햄은 알레르기나 품절로 장바구니에서 뺐어요.' },
    { type: 'READY_MEAL', draftMenuId: 41, slotIds: [101, 102, 103, 104, 105, 106, 107], productId: 601, text: '부대찌개는 완제품 부대찌개밀키트 하나로 담았어요. 직접 만들고 싶으면 직접 요리로 바꿀 수 있어요.' },
    { type: 'BASIC_SEASONING', draftMenuId: 41, slotIds: [110], productId: null, text: '간장은 담지 않았어요. 집에 없으면 추가해 주세요.' },
  ],
  removedPinnedProductIds: [505],
  removedItems: [{ draftMenuId: 41, productId: 505, name: '스팸 클래식', reason: 'ALLERGY' }],
  addedProductIds: [],
}

/** 비슷한 요리로 담은 상품이 있는 카레라이스 초안 */
export const draftSimilarDishMock: DraftResponse = {
  ...draftMock,
  draftId: 32,
  allergenIds: [],
  lowCalorie: false,
  menus: [
    {
      draftMenuId: 42,
      menuName: '카레라이스',
      readyMealAllowed: true, readyMeals: [],
      ingredients: [
        { slotId: 201, menuIngredientId: 31, ingredient: '카레', type: 'REQUIRED', criteria: '고형·분말 카레', state: 'AUTO' },
        { slotId: 202, menuIngredientId: 32, ingredient: '감자', type: 'REQUIRED', criteria: null, state: 'AUTO' },
      ],
      items: [
        item({ productId: 701, name: '마크니커리', price: 4980, capacity: '170g', kind: 'READY_MEAL', slotIds: [201, 202], grade: 'AMBIGUOUS', originalDish: '인도 마크니 카레' }),
      ],
      uncoveredSlotIds: [],
      missingSlots: [],
    },
  ],
  notices: [
    { type: 'SIMILAR_DISH', draftMenuId: 42, slotIds: [201, 202], productId: 701, text: '카레라이스와 맞는 상품이 없어 비슷한 요리로 담았어요: 마크니커리 (인도 마크니 카레)' },
  ],
}

/** 처음 보는 메뉴 — 재료·상품이 빈 목록이고 끝나면 알림이 온다 */
export const draftPreparingMock: DraftResponse = {
  draftId: 33,
  status: 'PREPARING',
  version: 0,
  allergenIds: [],
  lowCalorie: false,
  menus: [{ draftMenuId: 43, menuName: '마라샹궈', readyMealAllowed: true, readyMeals: [], ingredients: [], items: [], uncoveredSlotIds: [], missingSlots: [] }],
  notices: [],
  removedPinnedProductIds: [],
  removedItems: [],
  addedProductIds: [],
}

export const draftFailedMock: DraftResponse = { ...draftPreparingMock, status: 'FAILED' }

/** 만들기 응답 — 문장에서 대두를 찾았고, 키위는 23종에 없다 */
export const draftCreateMock: DraftCreateResponse = {
  draft: draftMock,
  suggestedAllergenIds: [5],
  unsupportedAllergies: ['키위'],
}

/** 알레르기 23종 (백엔드 allergen 테이블과 같은 id) */
export const allergensMock: AllergenResponse[] = [
  '계란', '우유', '메밀', '땅콩', '대두', '밀', '고등어', '게', '새우', '돼지고기', '복숭아', '토마토',
  '아황산류', '호두', '닭고기', '쇠고기', '오징어', '조개류', '잣', '참깨', '들깨', '아몬드', '캐슈너트',
].map((name, i) => ({ id: i + 1, name, labelRequired: i < 19 }))

/** 상품 시트의 대신 담을 상품 목업 (Storybook 용, 햄 칸) */
export const draftAlternativesMock: DraftAlternative[] = [
  { productId: 501, name: '모듬햄', price: 3580, salePrice: 3580, discountRate: null, imageUrl: null, capacity: '300g', kind: 'PARTIAL', slotIds: [101, 102], current: true },
  { productId: 511, name: '스팸 클래식', price: 3280, salePrice: 3280, discountRate: null, imageUrl: null, capacity: '200g', kind: 'SINGLE', slotIds: [101], current: false },
  { productId: 512, name: '런천미트', price: 4190, salePrice: 4190, discountRate: null, imageUrl: null, capacity: '340g', kind: 'SINGLE', slotIds: [101], current: false },
  { productId: 513, name: '부대찌개용 소시지', price: 3490, salePrice: 3490, discountRate: null, imageUrl: null, capacity: '250g', kind: 'SINGLE', slotIds: [101], current: false },
  { productId: 601, name: '부대찌개밀키트 2인', price: 12900, salePrice: 12900, discountRate: null, imageUrl: null, capacity: '900g', kind: 'READY_MEAL', slotIds: [101, 102, 103, 104, 105, 106, 107], current: false },
]

/** 내역 목업 — 백엔드 API 가 없다 */
export const draftHistoryMock: DraftHistoryItem[] = [
  { draftId: 31, status: 'DRAFTING', message: '부대찌개 우유 빼고', menuNames: ['부대찌개'], itemCount: 4, amount: 14470, createdAt: '2026-12-20T09:12:00' },
  { draftId: 33, status: 'PREPARING', message: '마라샹궈', menuNames: ['마라샹궈'], itemCount: 0, amount: 0, createdAt: '2026-12-20T08:40:00' },
  { draftId: 28, status: 'COMMITTED', message: '김치찌개', menuNames: ['김치찌개'], itemCount: 5, amount: 18240, createdAt: '2026-12-18T19:02:00' },
]
