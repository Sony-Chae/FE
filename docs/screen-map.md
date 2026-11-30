# 화면 → 컴포넌트 → API 매핑

캔버스 **디자인 v2** 보드 = 라우트 = 페이지 파일. 새 기능을 붙일 때 이 표부터 갱신한다.
API 명세는 Notion > API 명세서 (결제 / 주문 / 재고). 담당: **나** = 결제·주문·장바구니·재고·피드/순위, 그 외는 표시.

## 시작 · 홈 · 상품

| 캔버스 | 화면 | 라우트 | 페이지 | 주요 컴포넌트 | API |
|---|---|---|---|---|---|
| 01 | 로그인 | `/login` | LoginPage | BaseButton(kakao, ghost), BaseBadge | (회원) `GET /oauth2/authorization/kakao`, 콜백, `POST /auth/refresh` |
| 02 | 홈 · 쿠폰 배너 + 피드 + TOP 5 | `/` | HomePage | AppHeader(home), SearchInput, **BaseCarousel + CouponBanner**, CategoryGrid, **RankingList**, ProductCard(vertical), BottomTabBar | (상품) `GET /api/home` · (나) `GET /api/rankings/best-sellers?days=3&size=5` · (나) `GET /api/cart` count |
| D1 | 상품 상세 · 쿠폰 받기(옵션) | `/products/:id` | ProductDetailPage | AppHeader(back, showCart), ProductThumb, PriceTag(lg), **CouponReceiveCard**, SectionCard, SummaryRow, BottomCTA | (상품) `GET /api/products/{id}` · (쿠폰) `POST /api/coupons/{promoId}/claim` · (나) `GET /api/stocks`, `POST /api/cart/items`, `POST /api/orders`, 품절 시 `POST /api/stocks/{id}/restock-alerts` |

## 장바구니 · 주문서

| 캔버스 | 화면 | 라우트 | 페이지 | 주요 컴포넌트 | API (모두 나, 쿠폰·회원 표시) |
|---|---|---|---|---|---|
| C1 · C2 | 장바구니 / 비어 있음 | `/cart` (`?empty=1`) | CartPage | AppHeader, **CartItemRow**(QuantityStepper), SectionCard, SummaryRow, StatusHero, BottomCTA | `GET /api/cart`, `PATCH /api/cart/items/{id}`, `DELETE /api/cart/items`, `POST /api/orders {items, cartItemIds}` |
| O1 · P1 · P5 | 주문서 · 결제 수단 2개 | `/orders/:id/checkout` (`?state=enough\|none\|expired`) | CheckoutPage | SectionCard, PriceTag(stacked), **CouponField**, **PaymentMethodOption** + WalletPanel(embedded), SummaryRow, BottomCTA | `GET /api/orders/{id}`, `GET /api/wallet` · 잔액: `POST /api/orders/{id}/pay`(Idempotency-Key), 부족 시 `POST /api/charges {purpose: ORDER}` → 토스 · 토스 바로: `POST /api/orders/{id}/toss` → 토스 결제창 → `POST /api/payments/toss/confirm` |
| O2 | 쿠폰 선택 시트 | (CheckoutPage 안) | — | BottomSheet, **CouponOption** | (쿠폰) `POST /api/coupons/applicable` · (나) `PUT /api/orders/{id}/coupon` |
| 13 | 주문서 만료 (30분) | (CheckoutPage 안) | — | BottomSheet, StatusHero(neutral), NoticeBanner | `pay` → 409 ORDER_NOT_PAYABLE, 다시 주문 `POST /api/orders`(새 키) |
| 11 | 배송지 선택 | `/addresses?orderId=` | AddressPage | AddressOption, BottomCTA | (회원) `GET /users/me/addresses` · (나) `PUT /api/orders/{id}/address` |

## 결제 · 충전

| 캔버스 | 화면 | 라우트 | 페이지 | 주요 컴포넌트 | API (나) |
|---|---|---|---|---|---|
| P2 | 토스 결제창 | — (토스 SDK) | — | — | `requestPayment({orderId: tossOrderId, amount, successUrl, failUrl})` |
| P3 → P4 · P8 · P9 | 충전 승인 처리 중 → 완료 / 확인 중 / 충전됨·결제 실패 | `/charges/success` (`?result=pending\|charged-not-paid`) | ChargeSuccessPage | StatusHero, **ProcessSteps**, SectionCard, SummaryRow, NoticeBanner, BottomCTA | `POST /api/charges/confirm {paymentKey, orderId, amount}` → 200 / 202 CHARGE_PENDING / payment.FAILED |
| P10 | 충전 실패 (승인 거절) | `/charges/fail` | ChargeFailPage | StatusHero(sale), SectionCard, SummaryRow, BottomCTA(column) | 토스 failUrl `?code=&message=` 또는 400 TOSS_CONFIRM_FAILED |
| P4 · P4-T | 결제 완료 (잔액 / 토스 바로) | `/payments/success?orderId=&method=wallet\|toss&charged=` | PaySuccessPage | SectionCard, **OrderItemRow**, SummaryRow, NoticeBanner, BaseButton(`href` 영수증), BottomTabBar | `pay` 200 / 충전 `confirm` / 토스 `confirm` 200 |
| P11 | 결제 실패 · 결제 직전 품절 | `/payments/fail?orderId=&method=` | PayFailPage | StatusHero(neutral, box), SectionCard, SummaryRow, NoticeBanner, BottomCTA | `pay` 또는 토스 `confirm` → 409 OUT_OF_STOCK (토스 승인 요청 안 함) |
| P6 | 잔액 · 거래 내역 | `/wallet` (탭) | WalletPage | AppHeader(title), BaseChip, SectionCard(inverse), **LedgerRow** | `GET /api/wallet`, `GET /api/wallet/ledger` |
| P7 | 직접 충전 · 금액 선택 | `/wallet/charge` | ChargePage | **ChargeAmountPicker**, SectionCard, SummaryRow, NoticeBanner, BottomCTA | `POST /api/charges {purpose: DIRECT}` → 토스 → confirm |

## 주문 내역 · 쿠폰함

| 캔버스 | 화면 | 라우트 | 페이지 | 주요 컴포넌트 | API |
|---|---|---|---|---|---|
| 08 | 주문 내역 | `/orders` (탭) | OrdersPage | AppHeader(title), BaseChip, OrderCard, BottomTabBar | (나) `GET /api/orders?status=&cursor=&size=20` (EXPIRED 기본 제외) |
| 09 | 주문 상세 · 취소 | `/orders/:id` | OrderDetailPage | OrderStepper, **OrderItemRow**, SectionCard, SummaryRow, BottomSheet, BaseButton(outline-danger) | (나) `GET /api/orders/{id}`, `POST /api/orders/{id}/cancel` |
| 10 | 쿠폰함 | `/coupons` (탭) | CouponsPage | AppHeader(title), BaseTabs, CouponCard, BottomTabBar | (쿠폰) `GET /coupons/me?status=` |

**굵게** = 디자인 v2에서 새로 만든 컴포넌트.

구현 순서·장애 대응은 [마트앱 설계 문서](https://claude.ai/artifact/FHpvDsbBMcRmswYai1Ekfm)를 따른다.

동시 조회수(ViewerBadge)는 팀 합의 전이라 화면에서 빠져 있다. 컴포넌트는 Storybook에 남아 있다.

## 타임세일 (타임세일 담당)

타임세일 화면(와이어프레임 03·04·05·12)과 하단 "타임세일" 탭은 담당자가 따로 붙인다.
디자인 시스템에는 그 화면용 컴포넌트가 Storybook **TimeSale/** 그룹으로 남아 있다:
SaleBanner, StockBar, LiveFeed, CouponOffer, CouponResultCard, RankCard (+ 공용 CountdownTimer).

## 실제 흐름에서 합쳐지는 화면

- O2 쿠폰 시트와 13 만료 시트는 주문서 위의 **BottomSheet**로 뜬다.
- P1 / P5 / O1은 같은 CheckoutPage다. 쿠폰·잔액 데이터에 따라 영역 모양만 바뀐다.
- P3 → P4 / P8 / P9는 같은 successUrl 페이지가 confirm 응답에 따라 바뀐다 (P4로는 replace 이동).
- C2 빈 장바구니는 CartPage에서 items가 비면 나온다.
