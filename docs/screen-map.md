# 화면 → 컴포넌트 → API 매핑

캔버스 **디자인 v2** 보드 = 라우트 = 페이지 파일. 새 기능을 붙일 때 이 표부터 갱신한다.
모든 화면이 백엔드 SonChae 저장소(Swagger `/v3/api-docs`) 기준으로 연동됐다. **추측한 경로를 적지 않는다** — 확인한 것만 적는다.
금액·할인 판정은 전부 서버가 한다. 프론트는 응답을 그대로 표시한다.

## 시작 · 홈 · 상품

| 캔버스 | 화면 | 라우트 | 페이지 | 주요 컴포넌트 | API |
|---|---|---|---|---|---|
| 01 | 로그인 | `/login?redirect=` | LoginPage | BaseButton(kakao, ghost), BaseBadge | 카카오 인가 페이지로 이동 |
| — | 카카오 로그인 콜백 | `/oauth/kakao` | KakaoCallbackPage | StatusHero, BottomCTA | (회원) `POST /api/auth/kakao` |
| — | 마이 · 로그아웃 | `/my` (탭, 로그인 필요) | MyPage | AppHeader(title), SectionCard, SummaryRow, **BaseSwitch** | (회원) `GET /api/users/me`, `POST /api/auth/logout` · (알림) `GET·PUT /api/users/me/notification-settings` |
| 02 | 홈 · 쿠폰 배너 + 카테고리 + TOP 10 + 할인 상품 | `/` | HomePage | AppHeader(home), SearchInput, **BaseCarousel + CouponBanner**, CategoryGrid, **RankingList**, ProductCard(vertical), BottomTabBar | (쿠폰) `GET /api/coupons/today` · (상품) `GET /api/categories`, `GET /api/products/best-sellers`, `GET /api/products?discountOnly=true` · (알림) `GET /api/users/me/notifications/unread-count` |
| S1 | 검색 · 자동완성 · 최근/인기 검색어 | `/search?keyword=` | SearchPage | AppHeader(search slot), SearchInput, **SearchSuggestList**, **RecentKeywords**, **PopularKeywords** | (상품) `GET /api/products/suggestions`, `GET /api/popular-searches` · (회원) `GET·DELETE /api/users/me/recent-searches` |
| S2 | 상품 목록 · 검색 결과 | `/products?keyword=&categoryId=&discountOnly=&includeSoldOut=&sort=` | ProductListPage | AppHeader(back, search slot, showCart), SearchInput(to), **CategoryFilter**, BaseChip, **ProductCard(grid)**, BottomSheet | (상품) `GET /api/products`, `GET /api/products/count`, `GET /api/categories` |
| D1 | 상품 상세 · 쿠폰 받기(옵션) | `/products/:id` | ProductDetailPage | AppHeader(back, showCart), ProductThumb, PriceTag(lg), **CouponReceiveCard**, SectionCard, SummaryRow, BottomCTA, **BaseToast** | (상품) `GET /api/products/{id}` · (쿠폰) `GET /api/coupons/today`, `POST /api/users/me/coupons`. (장바구니) `POST /api/cart/items` · (알림) `GET·POST·DELETE /api/products/{id}/restock-subscriptions` (품절일 때). 바로 구매는 목업 |

## 장바구니 · 주문서

| 캔버스 | 화면 | 라우트 | 페이지 | 주요 컴포넌트 | API |
|---|---|---|---|---|---|
| C1 · C2 | 장바구니 / 비어 있음 | `/cart` (로그인 필요) | CartPage | AppHeader, **CartItemRow**(QuantityStepper), SectionCard, SummaryRow, StatusHero, BottomCTA | `GET /api/cart`, `PATCH·DELETE /api/cart/items/{id}` (stores/cart.ts) |
| O1 · P1 · P5 | 주문서 · 결제 수단 2개 | `/orders/:id/checkout` (`?state=enough\|none\|expired`) | CheckoutPage | SectionCard, PriceTag(stacked), **CouponField**, **PaymentMethodOption** + WalletPanel(embedded), SummaryRow, BottomCTA | `GET /api/orders/{id}` · `GET /api/wallet` · `POST /api/orders/{id}/payments` (WALLET). 만료 카운트다운은 `secondsUntilExpire`(서버가 센 남은 초). 잔액 부족이면 `/wallet/charge?next=order&order=&amount=` 로 보낸다. 배송지는 서버에 없어 고정 표시 |
| O2 | 쿠폰 선택 시트 | (CheckoutPage 안) | — | BottomSheet, **CouponOption**(multiple) | `GET·PUT /api/orders/{id}/coupons`. **상품당 1장씩 여러 장** 가능 — PUT 은 보낸 목록으로 통째로 바뀐다(빈 배열=전부 해제). `applicable`·`expectedDiscountAmount` 를 서버가 판정한다 |
| 13 | 주문서 만료 (10분) | (CheckoutPage 안) | — | BottomSheet, StatusHero(neutral), NoticeBanner | `payable=false` 또는 `secondsUntilExpire` 가 0이 되면 뜬다. 쿠폰 조회는 만료 주문서에 409 를 주므로 실패를 삼키고 주문만 그린다 |

## 결제 · 충전

| 캔버스 | 화면 | 라우트 | 페이지 | 주요 컴포넌트 | API |
|---|---|---|---|---|---|
| P2 | 토스 결제창 | — (토스 SDK) | — | — | `requestPayment({orderId: tossOrderId, amount, successUrl, failUrl})` |
| P3 → P4 · P8 · P9 | 충전 승인 처리 중 → 완료 / 확인 중 / 충전됨·결제 실패 | `/charges/success` (`?result=pending\|charged-not-paid`) | ChargeSuccessPage | StatusHero, **ProcessSteps**, SectionCard, SummaryRow, NoticeBanner, BottomCTA | `POST /api/wallet/charges/{pgOrderId}/confirm` → `next-order` 가 있으면 이어서 `POST /api/orders/{id}/payments`. 503 은 실패가 아니라 '확인 중' |
| P10 | 충전 실패 (승인 거절) | `/charges/fail` | ChargeFailPage | StatusHero(sale), SectionCard, SummaryRow, BottomCTA(column) | 토스 failUrl `?code=&message=` 또는 400 TOSS_CONFIRM_FAILED |
| P4 · P4-T | 결제 완료 (잔액 / 토스 바로) | `/payments/success?orderId=&method=wallet\|toss&charged=` | PaySuccessPage | SectionCard, **OrderItemRow**, SummaryRow, NoticeBanner, BaseButton(`href` 영수증), BottomTabBar | `pay` 200 / 충전 `confirm` / 토스 `confirm` 200 |
| P11 | 결제 실패 · 결제 직전 품절 | `/payments/fail?orderId=&method=` | PayFailPage | StatusHero(neutral, box), SectionCard, SummaryRow, NoticeBanner, BottomCTA | `pay` 또는 토스 `confirm` → 409 OUT_OF_STOCK (토스 승인 요청 안 함) |
| P6 | 잔액 · 거래 내역 | `/wallet` (탭) | WalletPage | AppHeader(title), BaseChip, SectionCard(inverse), **LedgerRow** | `GET /api/wallet` · `GET /api/wallet/ledger?cursor=&size=`. 원장 제목은 `refType`·`refId` 로 만든다(서버가 제목을 주지 않는다) |
| P7 | 직접 충전 · 금액 선택 | `/wallet/charge` | ChargePage | **ChargeAmountPicker**, SectionCard, SummaryRow, NoticeBanner, BottomCTA | `POST /api/wallet/charges` → 토스 결제창(widgets). 금액·주문번호는 서버가 만든 값을 그대로 넘긴다 |

## 주문 내역 · 쿠폰함

| 캔버스 | 화면 | 라우트 | 페이지 | 주요 컴포넌트 | API |
|---|---|---|---|---|---|
| 08 | 주문 내역 | `/orders` (탭) | OrdersPage | AppHeader(title), BaseChip, OrderCard, BottomTabBar | `GET /api/users/me/orders?cursor=&size=`. `PENDING` + `payable=false` 는 '주문서 만료' 로 표시 |
| 09 | 주문 상세 · 취소 | `/orders/:id` | OrderDetailPage | OrderStepper, **OrderItemRow**, SectionCard, SummaryRow, BottomSheet, BaseButton(outline-danger) | `GET /api/orders/{id}` · `POST /api/orders/{id}/cancel`. `paidMethod` 로 환불 안내가 갈린다 — 잔액은 바로, 토스는 카드사가 환급 시점을 정한다. 503 은 '취소 처리 중' |
| 10 | 쿠폰함 | `/coupons` (탭, 로그인 필요) | CouponsPage | AppHeader(title), BaseTabs, CouponCard, BottomTabBar | (쿠폰) `GET /api/users/me/coupons?status=&cursor=` |
| — | 쿠폰 받기 | `/coupons/today` | CouponClaimPage | AppHeader(back), **CouponReceiveCard**, NoticeBanner | (쿠폰) `GET /api/coupons/today`, `GET /api/coupons`, `GET /api/coupons/{id}/stock`, `GET·POST /api/users/me/coupons` |
| — | 쿠폰 오픈 알림 ("20시 쿠폰이 열렸어요") | 모든 화면 (`meta.quiet` 제외) | App.vue | **BaseToast**(top), `useCouponOpenAlert` | (쿠폰) `GET /api/coupons/today`의 `secondsUntilOpen`으로 시간을 맞춘다. 서버 알림은 쓰지 않는다 |
| — | 새 알림 토스트 (실시간) | 모든 화면 (`meta.quiet` 제외) | App.vue | **BaseToast**(top), `stores/notifications.ts` | (알림) `GET /api/users/me/notifications/stream` (SSE) |
| — | 알림 종 + 안 읽은 수 | 홈, 탭 화면, 상품 목록·상세, 장바구니, 주문 상세 | 각 페이지 | AppHeader(home 또는 `showNotice`), `stores/notifications.ts` | (알림) `GET /api/users/me/notifications/unread-count` |
| — | 알림 목록 | `/notifications` (로그인 필요) | NotificationsPage | AppHeader(back), **NotificationRow**, NoticeBanner | (알림) `GET /api/users/me/notifications?cursor=`, `POST …/{id}/read`, `POST …/read-all` |

**굵게** = 디자인 v2에서 새로 만든 컴포넌트.

구현 순서·장애 대응은 [마트앱 설계 문서](https://claude.ai/artifact/FHpvDsbBMcRmswYai1Ekfm)를 따른다.

동시 조회수(ViewerBadge)는 팀 합의 전이라 화면에서 빠져 있다. 컴포넌트는 Storybook에 남아 있다.

## 타임세일 (이 레포 범위 아님)

타임세일 화면(와이어프레임 03·04·05·12)과 하단 "타임세일" 탭은 이 레포에 없다.
디자인 시스템에는 그 화면용 컴포넌트가 Storybook **TimeSale/** 그룹으로 남아 있다:
SaleBanner, StockBar, LiveFeed, CouponOffer, CouponResultCard, RankCard (+ 공용 CountdownTimer).

## 실제 흐름에서 합쳐지는 화면

- O2 쿠폰 시트와 13 만료 시트는 주문서 위의 **BottomSheet**로 뜬다.
- P1 / P5 / O1은 같은 CheckoutPage다. 쿠폰·잔액 데이터에 따라 영역 모양만 바뀐다.
- P3 → P4 / P8 / P9는 같은 successUrl 페이지가 confirm 응답에 따라 바뀐다 (P4로는 replace 이동).
- C2 빈 장바구니는 CartPage에서 items가 비면 나온다.
