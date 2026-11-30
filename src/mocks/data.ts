/**
 * 목업 데이터 — API 연결 전 화면 뼈대용. 금액은 캔버스(디자인 v2) 예시와 맞춰 두었다.
 * 실제 연동 시 페이지에서 API 호출로 교체하고 이 파일 import를 지운다.
 */
import type {
  Address,
  ApplicableCoupon,
  CartItem,
  CartSummary,
  Category,
  Coupon,
  CouponPromo,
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

/** 숫자 → "1,000원" */
export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`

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

export const cartItems: CartItem[] = [
  { cartItemId: 11, product: products.tomato!, quantity: 1, lineAmount: 8000, soldOut: false, reason: null },
  { cartItemId: 12, product: products.yogurt!, quantity: 1, lineAmount: 8000, soldOut: false, reason: null },
  { cartItemId: 13, product: products.apple!, quantity: 1, lineAmount: 8000, soldOut: false, reason: null },
  { cartItemId: 14, product: products.hallabong!, quantity: 1, lineAmount: 19900, soldOut: true, reason: 'OUT_OF_STOCK' },
]

export const cartSummary: CartSummary = { count: 3, originalTotal: 27000, productDiscount: 3000, totalAmount: 24000 }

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

/* ---------------- 타임세일 컴포넌트 스토리용 (타임세일 담당) ---------------- */

export const liveFeed: LiveFeedItem[] = [
  { id: 1, region: '망원동', text: '한우 등심 1개 구매', ago: '방금' },
  { id: 2, region: '서교동', text: '한우 등심 1개 구매', ago: '2초 전' },
]
