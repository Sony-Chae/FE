import { useAuthStore } from '@/stores/auth'
import { useLoginPromptStore } from '@/stores/loginPrompt'
import { createRouter, createWebHistory, START_LOCATION, type RouteRecordRaw } from 'vue-router'
import { loginRoute } from '@/utils/loginRoute'

/**
 * 라우트 = 캔버스(디자인 v2) 화면. 주석은 캔버스 보드 이름.
 * meta.tab: BottomTabBar 활성 탭. 탭 루트 화면에만 붙인다.
 * meta.requiresAuth: 로그인해야 볼 수 있는 화면. 비로그인이면 /login?redirect=로 보낸다.
 * meta.quiet: 쿠폰 오픈·새 알림 토스트를 띄우지 않는 화면. 로그인·결제처럼 방해되면 안 되거나, 쿠폰 받기처럼 이미 보이는 곳.
 * 페이지는 lazy import라서 화면별로 번들이 나뉜다.
 *
 * 타임세일 화면(03·04·05·12)은 이 레포에 없다.
 * 토스 결제창(P2)은 토스 SDK가 띄우는 창이라 라우트가 없다. successUrl/failUrl만 우리 페이지다.
 */
export const routes: RouteRecordRaw[] = [
  // 시작 · 홈 · 상품
  { path: '/login', name: 'login', component: () => import('@/pages/LoginPage.vue'), meta: { quiet: true } }, // 01
  { path: '/oauth/kakao', name: 'kakao-callback', component: () => import('@/pages/KakaoCallbackPage.vue'), meta: { quiet: true } }, // 카카오 인가 후 돌아오는 주소
  { path: '/', name: 'home', component: () => import('@/pages/HomePage.vue'), meta: { tab: 'home' } }, // 02
  { path: '/search', name: 'search', component: () => import('@/pages/SearchPage.vue') }, // S1
  { path: '/products', name: 'products', component: () => import('@/pages/ProductListPage.vue') }, // 목록 · 검색 결과
  { path: '/products/:id', name: 'product', component: () => import('@/pages/ProductDetailPage.vue') }, // D1

  // 장바구니 · 주문서
  { path: '/cart', name: 'cart', component: () => import('@/pages/CartPage.vue'), meta: { requiresAuth: true } }, // C1 · C2(비었을 때)
  { path: '/orders/:id/checkout', name: 'checkout', component: () => import('@/pages/CheckoutPage.vue'), meta: { quiet: true } }, // O1 · P1 · P5 · O2 · 13
  // 배송지 선택(캔버스 11)은 흐름에서 뺐다 — 서버에 배송지 API 가 없어 주문서에 고정 표시한다

  // 결제 · 충전
  { path: '/charges/success', name: 'charge-success', component: () => import('@/pages/ChargeSuccessPage.vue'), meta: { quiet: true } }, // P3 → P4 · P8 · P9
  { path: '/charges/fail', name: 'charge-fail', component: () => import('@/pages/ChargeFailPage.vue'), meta: { quiet: true } }, // P10
  { path: '/payments/success', name: 'pay-success', component: () => import('@/pages/PaySuccessPage.vue'), meta: { quiet: true } }, // P4 · P4-T(?method=toss)
  { path: '/payments/fail', name: 'pay-fail', component: () => import('@/pages/PayFailPage.vue'), meta: { quiet: true } }, // P11 결제 직전 품절
  { path: '/wallet', name: 'wallet', component: () => import('@/pages/WalletPage.vue'), meta: { tab: 'wallet', requiresAuth: true } }, // P6
  { path: '/wallet/charge', name: 'wallet-charge', component: () => import('@/pages/ChargePage.vue'), meta: { quiet: true } }, // P7

  // 주문 내역 · 쿠폰함
  { path: '/orders', name: 'orders', component: () => import('@/pages/OrdersPage.vue'), meta: { tab: 'my', requiresAuth: true } }, // 08
  { path: '/orders/:id', name: 'order-detail', component: () => import('@/pages/OrderDetailPage.vue'), meta: { requiresAuth: true } }, // 09
  { path: '/coupons', name: 'coupons', component: () => import('@/pages/CouponsPage.vue'), meta: { requiresAuth: true } }, // 10 (하단 탭에서 빠짐 — 쿠폰 받기 화면의 [내 쿠폰함])
  { path: '/coupons/today', name: 'coupons-today', component: () => import('@/pages/CouponClaimPage.vue'), meta: { quiet: true } }, // 쿠폰 받기

  // AI 장보기 — A1 요청 · A1-1 준비 중/실패 · A2 초안 · A3 바꾸기 후 · 담기 후 (?draftId= 로 이어 하기)
  // 하단 탭 '채소니 AI'의 목적지. 입력창이 하단을 써서 탭바는 그리지 않는다 (meta.tab 없음)
  { path: '/ai-cart', name: 'ai-cart', component: () => import('@/pages/AiCartPage.vue'), meta: { requiresAuth: true } },
  { path: '/ai-cart/history', name: 'ai-cart-history', component: () => import('@/pages/AiCartHistoryPage.vue'), meta: { requiresAuth: true } },

  // 알림 · 마이
  { path: '/notifications', name: 'notifications', component: () => import('@/pages/NotificationsPage.vue'), meta: { requiresAuth: true } },
  { path: '/my', name: 'my', component: () => import('@/pages/MyPage.vue'), meta: { tab: 'my', requiresAuth: true } },

  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/pages/NotFoundPage.vue') },
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: (to, from, saved) => saved ?? (to.path === from.path ? undefined : { top: 0 }),
})

/** 이 탭에서 "로그인 없이 둘러보기"를 골랐는지. 새로고침해도 로그인 화면으로 돌아가지 않게 한다 */
const GUEST_KEY = 'browse-as-guest'

router.beforeEach(async (to, from) => {
  // 새로고침 직후에는 쿠키로 로그인을 되살릴 때까지 기다린다 (앱을 켤 때 한 번)
  const auth = useAuthStore()
  await auth.init()
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    // 앱을 처음 열며 바로 들어온 경우엔 물어볼 바탕 화면이 없다 — 로그인 화면이 안내 줄로 설명한다
    if (from === START_LOCATION) return loginRoute(to.fullPath)
    useLoginPromptStore().ask(to.fullPath)
    return false
  }
  if (auth.isLoggedIn) return to.name === 'login' ? { name: 'home' } : undefined

  if (to.name === 'home') {
    if (from.name === 'login') sessionStorage.setItem(GUEST_KEY, '1')
    // 앱을 처음 열 때만 로그인 화면부터 보여 준다. 상품 링크처럼 다른 주소로 들어오면 그대로 연다
    else if (from === START_LOCATION && !sessionStorage.getItem(GUEST_KEY)) return { name: 'login' }
  }
})
