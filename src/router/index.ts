import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

/**
 * 라우트 = 캔버스(디자인 v2) 화면. 주석은 캔버스 보드 이름.
 * meta.tab: BottomTabBar 활성 탭. 탭 루트 화면에만 붙인다.
 * 페이지는 lazy import라서 화면별로 번들이 나뉜다.
 *
 * 타임세일 화면(03·04·05·12)은 타임세일 담당이 따로 붙인다.
 * 토스 결제창(P2)은 토스 SDK가 띄우는 창이라 라우트가 없다. successUrl/failUrl만 우리 페이지다.
 */
export const routes: RouteRecordRaw[] = [
  // 시작 · 홈 · 상품
  { path: '/login', name: 'login', component: () => import('@/pages/LoginPage.vue') }, // 01
  { path: '/', name: 'home', component: () => import('@/pages/HomePage.vue'), meta: { tab: 'home' } }, // 02
  { path: '/products/:id', name: 'product', component: () => import('@/pages/ProductDetailPage.vue') }, // D1

  // 장바구니 · 주문서
  { path: '/cart', name: 'cart', component: () => import('@/pages/CartPage.vue') }, // C1 · C2(?empty=1)
  { path: '/orders/:id/checkout', name: 'checkout', component: () => import('@/pages/CheckoutPage.vue') }, // O1 · P1 · P5 · O2 · 13
  { path: '/addresses', name: 'addresses', component: () => import('@/pages/AddressPage.vue') }, // 11

  // 결제 · 충전
  { path: '/charges/success', name: 'charge-success', component: () => import('@/pages/ChargeSuccessPage.vue') }, // P3 → P4 · P8 · P9
  { path: '/charges/fail', name: 'charge-fail', component: () => import('@/pages/ChargeFailPage.vue') }, // P10
  { path: '/payments/success', name: 'pay-success', component: () => import('@/pages/PaySuccessPage.vue') }, // P4 · P4-T(?method=toss)
  { path: '/payments/fail', name: 'pay-fail', component: () => import('@/pages/PayFailPage.vue') }, // P11 결제 직전 품절
  { path: '/wallet', name: 'wallet', component: () => import('@/pages/WalletPage.vue'), meta: { tab: 'wallet' } }, // P6
  { path: '/wallet/charge', name: 'wallet-charge', component: () => import('@/pages/ChargePage.vue') }, // P7

  // 주문 내역 · 쿠폰함
  { path: '/orders', name: 'orders', component: () => import('@/pages/OrdersPage.vue'), meta: { tab: 'orders' } }, // 08
  { path: '/orders/:id', name: 'order-detail', component: () => import('@/pages/OrderDetailPage.vue') }, // 09
  { path: '/coupons', name: 'coupons', component: () => import('@/pages/CouponsPage.vue'), meta: { tab: 'coupons' } }, // 10

  { path: '/:pathMatch(.*)*', redirect: '/' },
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})
