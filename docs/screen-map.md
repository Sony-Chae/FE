# 화면 → 컴포넌트 → API 매핑

캔버스 **디자인 v2** 보드 = 라우트 = 페이지 파일. 새 기능을 붙일 때 이 표부터 갱신한다.
모든 화면이 백엔드 SonChae 저장소(Swagger `/v3/api-docs`) 기준으로 연동됐다. **추측한 경로를 적지 않는다** — 확인한 것만 적는다.
금액·할인 판정은 전부 서버가 한다. 프론트는 응답을 그대로 표시한다.

## 화면 진입과 공통 UI

하단 메뉴는 홈 · AI 장보기 · 지갑 · 마이 순이다. 주문 관리에서는 마이 탭이 활성화된다. AI 장보기에서는 입력창이 하단에 표시된다.

[UI 리팩토링 기록](../../docs/ui-refactor.md)에서 변경 원인과 공통 수정 위치를, [Storybook 가이드](../src/docs/Guide.mdx)에서 역할별 사용법을 확인한다. 홈 배너, 쿠폰 받기, 쿠폰함이 공유하는 티켓 모양은 `CouponTicket`이 담당한다.

## 시작 · 홈 · 상품

| 캔버스 | 화면 | 라우트 | 페이지 | 주요 컴포넌트 | API |
|---|---|---|---|---|---|
| 01 | 로그인 | `/login?redirect=` | LoginPage | LoginIntro, BaseButton(kakao, on-brand) | 카카오 인가 페이지로 이동 |
| — | 카카오 로그인 콜백 | `/oauth/kakao` | KakaoCallbackPage | StatusHero, BottomCTA | (회원) `POST /api/auth/kakao` |
| — | 마이 · 주문내역 · 쿠폰함 가기 · 건강 정보 · 로그아웃 | `/my` (탭, 로그인 필요) | MyPage | AppHeader(title), SectionCard, SummaryRow(+BaseButton 주문내역 `/orders`, 쿠폰함 [보기] `/coupons`), **BaseSwitch**, BottomSheet + **AllergenPicker**(알레르기 등록) | (회원) `GET /api/users/me`, `POST /api/auth/logout` · (알레르기) `GET /api/allergens`, `GET·PUT /api/users/me/allergens` · (알림) `GET·PUT /api/users/me/notification-settings` |
| 02 | 홈 · 쿠폰 배너 + 카테고리 + TOP 10 + 할인 상품 | `/` | HomePage | AppHeader(home), ShoppingAgent(compact), SearchInput, **BaseCarousel + CouponBanner**, CategoryGrid, **RankingList**, ProductCard(vertical), BottomTabBar | (쿠폰) `GET /api/coupons/today` · (상품) `GET /api/categories`, `GET /api/products/best-sellers`, `GET /api/products?discountOnly=true` · (알림) `GET /api/users/me/notifications/unread-count` |
| S1 | 검색 · 자동완성 · 최근/인기 검색어 | `/search?keyword=` | SearchPage | AppHeader(search slot), SearchInput, **SearchSuggestList**, **RecentKeywords**, **PopularKeywords** | (상품) `GET /api/products/suggestions`, `GET /api/popular-searches` · (회원) `GET·DELETE /api/users/me/recent-searches` |
| S2 | 상품 목록 · 검색 결과 | `/products?keyword=&categoryId=&discountOnly=&includeSoldOut=&sort=` | ProductListPage | AppHeader(back, search slot, showCart), SearchInput(to), **CategoryFilter**, BaseChip, **ProductCard(grid)**, BottomSheet | (상품) `GET /api/products`, `GET /api/products/count`, `GET /api/categories` |
| D1 | 상품 상세 · 쿠폰 받기(옵션) | `/products/:id` | ProductDetailPage | AppHeader(back, showCart), ProductThumb(hero), PriceTag(lg), **CouponReceiveCard**, SectionCard, SummaryRow, BottomCTA, **BaseToast** | (상품) `GET /api/products/{id}` · (쿠폰) `GET /api/coupons/today`, `POST /api/users/me/coupons`. (장바구니) `POST /api/cart/items` · (알림) `GET·POST·DELETE /api/products/{id}/restock-subscriptions` (품절일 때). 바로 구매는 목업 |

## 장바구니 · 주문서

| 캔버스 | 화면 | 라우트 | 페이지 | 주요 컴포넌트 | API |
|---|---|---|---|---|---|
| C1 · C2 | 장바구니 / 비어 있음 | `/cart` (로그인 필요) | CartPage | AppHeader, BaseCheckbox, **CartItemRow**(QuantityStepper), SectionCard, SummaryRow, StatusHero, BottomCTA | `GET /api/cart`, `PATCH·DELETE /api/cart/items/{id}` (stores/cart.ts). `aiCartMenus` 가 있는 상품은 "채소니가 담은 장바구니" SectionCard(brand-soft, 영역만 전체 선택) 안에 요리마다 **CartSubgroup**(이름·개수), 요리가 둘 이상이면 "부대찌개·된장찌개 공통" CartSubgroup 으로 위에, 나머지는 "직접 담은 상품" 으로 아래에 (채소니 영역이 없으면 제목 없이 하나) |
| O1 · P1 · P5 | 주문서 · 결제 수단 2개 | `/orders/:id/checkout` (`?state=enough\|none\|expired`) | CheckoutPage | SectionCard, PriceTag(stacked), **CouponField**, **PaymentMethodOption** + WalletPanel(embedded), SummaryRow, BottomCTA | `GET /api/orders/{id}` · `GET /api/wallet` · `POST /api/orders/{id}/payments` (WALLET). 만료 카운트다운은 `secondsUntilExpire`(서버가 센 남은 초). 잔액 부족이면 `/wallet/charge?next=order&order=&amount=` 로 보낸다. 배송지는 서버에 없어 고정 표시 |
| O2 | 쿠폰 선택 시트 | (CheckoutPage 안) | — | BottomSheet, SheetHeader, **CouponOption**(multiple) | `GET·PUT /api/orders/{id}/coupons`. **상품당 1장씩 여러 장** 가능 — PUT 은 보낸 목록으로 통째로 바뀐다(빈 배열=전부 해제). `applicable`·`expectedDiscountAmount` 를 서버가 판정한다 |
| 13 | 주문서 만료 (10분) | (CheckoutPage 안) | — | BottomSheet, StatusHero(neutral), NoticeBanner | `payable=false` 또는 `secondsUntilExpire` 가 0이 되면 뜬다. 쿠폰 조회는 만료 주문서에 409 를 주므로 실패를 삼키고 주문만 그린다 |

## 결제 · 충전

| 캔버스 | 화면 | 라우트 | 페이지 | 주요 컴포넌트 | API |
|---|---|---|---|---|---|
| P2 | 토스 결제창 | — (토스 SDK) | — | — | `requestPayment({orderId: tossOrderId, amount, successUrl, failUrl})` |
| P3 → P4 · P8 · P9 | 충전 승인 처리 중 → 완료 / 확인 중 / 충전됨·결제 실패 | `/charges/success` (`?result=pending\|charged-not-paid`) | ChargeSuccessPage | StatusHero, **ProcessSteps**, SectionCard, SummaryRow, NoticeBanner, BottomCTA | `POST /api/wallet/charges/{pgOrderId}/confirm` → `next-order` 가 있으면 이어서 `POST /api/orders/{id}/payments`. 503 은 실패가 아니라 '확인 중' |
| P10 | 충전 실패 (승인 거절) | `/charges/fail` | ChargeFailPage | StatusHero(sale), SectionCard, SummaryRow, BottomCTA(column) | 토스 failUrl `?code=&message=` 또는 400 TOSS_CONFIRM_FAILED |
| P4 · P4-T | 결제 완료 (잔액 / 토스 바로) | `/payments/success?orderId=&method=wallet\|toss&charged=` | PaySuccessPage | StatusHero(celebrate), SectionCard, **OrderItemRow**, SummaryRow, NoticeBanner, BaseButton(`href` 영수증), BottomTabBar | `pay` 200 / 충전 `confirm` / 토스 `confirm` 200 |
| P11 | 결제 실패 · 결제 직전 품절 | `/payments/fail?orderId=&method=` | PayFailPage | StatusHero(neutral, box), SectionCard, SummaryRow, NoticeBanner, BottomCTA | `pay` 또는 토스 `confirm` → 409 OUT_OF_STOCK (토스 승인 요청 안 함) |
| P6 | 지갑 · 거래 내역 | `/wallet` (탭) | WalletPage | AppHeader(title), BaseChip, WalletBalanceCard, **LedgerRow** | `GET /api/wallet` · `GET /api/wallet/ledger?cursor=&size=`. 원장 제목은 `refType`·`refId` 로 만든다(서버가 제목을 주지 않는다) |
| P7 | 직접 충전 · 금액 선택 | `/wallet/charge` | ChargePage | **ChargeAmountPicker**, SectionCard, SummaryRow, NoticeBanner, BottomCTA | `POST /api/wallet/charges` → 토스 결제창(widgets). 금액·주문번호는 서버가 만든 값을 그대로 넘긴다 |

## 주문 내역 · 쿠폰함

| 캔버스 | 화면 | 라우트 | 페이지 | 주요 컴포넌트 | API |
|---|---|---|---|---|---|
| 08 | 주문 관리 | `/orders` (마이 → 쇼핑 → 주문내역) | OrdersPage | AppHeader(back), BaseTabs(compact), OrderCard, BottomTabBar | `GET /api/users/me/orders?cursor=&size=`. `PENDING` + `payable=false` 는 '주문서 만료' 로 표시. 주문 취소 탭은 불러온 목록에서 `CANCELED`만 보여 준다. 취소 요청은 상세에서 한다 |
| 09 | 주문 상세 · 취소 | `/orders/:id` | OrderDetailPage | OrderStepper, **OrderItemRow**, SectionCard, SummaryRow, BottomSheet, BaseButton(outline-danger) | `GET /api/orders/{id}` · `POST /api/orders/{id}/cancel`. `paidMethod` 로 환불 안내가 갈린다 — 잔액은 바로, 토스는 카드사가 환급 시점을 정한다. 503 은 '취소 처리 중' |
| 10 | 쿠폰함 | `/coupons` (로그인 필요. 마이 → 쇼핑 → 쿠폰함 또는 쿠폰 받기 → 내 쿠폰함) | CouponsPage | AppHeader(back), BaseTabs, CouponCard | (쿠폰) `GET /api/users/me/coupons?status=&cursor=` |
| — | 쿠폰 받기 | `/coupons/today` | CouponClaimPage | AppHeader(back), **CouponReceiveCard**, NoticeBanner | (쿠폰) `GET /api/coupons/today`, `GET /api/coupons`, `GET /api/coupons/{id}/stock`, `GET·POST /api/users/me/coupons` |
| — | 쿠폰 오픈 알림 ("20시 쿠폰이 열렸어요") | 모든 화면 (`meta.quiet` 제외) | App.vue | **BaseToast**(top), `useCouponOpenAlert` | (쿠폰) `GET /api/coupons/today`의 `secondsUntilOpen`으로 시간을 맞춘다. 서버 알림은 쓰지 않는다 |
| — | 새 알림 토스트 (실시간) | 모든 화면 (`meta.quiet` 제외) | App.vue | **BaseToast**(top), `stores/notifications.ts` | (알림) `GET /api/users/me/notifications/stream` (SSE) |
| — | 알림 종 + 안 읽은 수 | 홈, 탭 화면, 상품 목록·상세, 장바구니, 주문 상세 | 각 페이지 | AppHeader(home 또는 `showNotice`), `stores/notifications.ts` | (알림) `GET /api/users/me/notifications/unread-count` |
| — | 알림 목록 | `/notifications` (로그인 필요) | NotificationsPage | AppHeader(back), **NotificationRow**, NoticeBanner | (알림) `GET /api/users/me/notifications?cursor=`, `POST …/{id}/read`, `POST …/read-all` |

## AI 장보기

화면 구성은 2026-12-20 B안 "대화 + 장바구니 시트" (백엔드 쪽 `docs/ai-cart-plan.md` 2절, 필드 뜻은 `docs/ai-cart-draft-ui.md`). 대화에는 요약 답만, 장바구니는 시트 한 곳에서만 그린다.

| 캔버스 | 화면 | 라우트 | 페이지 | 주요 컴포넌트 | API |
|---|---|---|---|---|---|
| A1 | 인사 · 메뉴 요청 · 만드는 중 | `/ai-cart` (하단 탭 "AI 장보기", 로그인 필요. 입력창이 하단을 써서 탭바는 없다) | AiCartPage | AppHeader(back, actions "새 대화"·"내역"), ShoppingAgent, AgentAvatar, **ChatBubble**(인사·요약 답), BaseChip([부대찌개 장바구니 꾸리기] [내 장바구니 검사하기]), **ProgressOverlay**(만드는 중), **ChatInput** + BottomCTA(column) | (AI 장보기) `POST /api/ai-cart/drafts` (201). 422 `NO_MENU`·`NO_INGREDIENTS`, 503 `LLM` 은 서버 문구를 말풍선으로. [내 장바구니 검사하기] 는 `GET /api/ai-cart/cart-check` — 판정·근거를 말풍선으로 (`cartCheckText`) + [장바구니 보기]. 저장한 알레르기가 없으면 [알레르기 고르기] → BottomSheet(AllergenPicker) → `PUT /api/users/me/allergens` 저장 후 검사. 바꾸기는 장바구니에서 (검사 결과는 대화에만, 내역엔 없다). 요리와 함께 말한 재료 조건 ("김치는 집에 있어") 은 서버가 첫 장바구니에 적용하고 첫 답에 안내 (AT_HOME·EXCLUDED). 장바구니가 있으면 입력은 `POST /api/ai-cart/drafts/{draftId}/messages` — 응답 `actions` (동작·처리 결과) 로 답 문장을 코드가 만든다 (`chatActionLines`). `pendingChanges` 가 있으면 말풍선 아래 [유지] [바꾸기], [바꾸기] 는 그 목록을 그대로 PATCH. ALTERNATIVES 는 그 칸의 후보 시트를, BY_INGREDIENT 는 묶음 상품의 [재료별로 보기] 를 연다. PAY 면 `payment` 로 잔액·필요한 금액을 말하고 [담고 결제하기] → 담기 → 주문서. 시트 머리에 [장바구니에 담기] [결제하기] (결제하기 = 담고 바로 주문서, 잔액 결제만). 지금 대화 하나는 localStorage(`ai-cart-chat`)에 두고 [새 대화] 전까지 잇는다 — [새 대화] 는 BottomSheet 로 "장바구니는 내역에 저장, 대화는 저장 안 됨" 확인 |
| A1-1 | 준비 중 / 준비 실패 | `/ai-cart?draftId=` | AiCartPage | **ProgressOverlay**(`leavable`, "채소니가 열심히 … 재료를 찾고 있어요", 단계는 시간으로 넘기고 마지막 단계는 결과까지 진행 중), 실패는 말풍선 + [다시 요청하기] | `status=PREPARING` 이면 알림 `AI_CART_DRAFT_READY`·`FAILED`(targetId=초안 id)가 오면 `GET /api/ai-cart/drafts/{id}` 로 다시 그림. 알림을 누르면 이 주소로 온다 (`utils/notificationLink.ts`) |
| A2 | 요약 답 · 장바구니 시트 | `/ai-cart?draftId=` (`&sheet=cart` 면 시트를 연 채로) | AiCartPage | ChatBubble(요약 답) + BaseButton(겹친 상품 [… 빼기]), **DraftTotalButton**("N개 · 금액 · 장바구니 보기 ›" — 장바구니를 여는 곳은 여기 하나, 말풍선마다 버튼 없음) + ChatInput, BottomSheet 안 SheetHeader, BaseFieldset, **DraftMenuSection**(머리 [장바구니에 담기], `conditions` = SectionCard(row) + SummaryRow(알레르기), **DraftItemRow**(`editable`, 누르면 `/products/{id}`), 빠진 재료를 이유별로 묶음 (`missingGroups`): 상품이 없어요·알레르기가 든 상품뿐·품절은 이름만, 알레르기 표시가 없어 확인 못 함은 [재료 직접 고르기 ›] → 표시 없는 상품만 (`candidates?unlabeledOnly=true`) 경고와 함께 보고 골라 `PIN confirmUnlabeled=true` (이 대화의 알레르기를 바꾸면 다시 확인), 직접 뺐어요·집에 있어요는 [+ 재료], BaseChip(추가해도 좋을 재료)), SectionCard(왜 이렇게 담았나요: 응답의 notices 로 바뀔 때마다 다시 그림. 완제품이 알레르기 등으로 빠지면 READY_MEAL_ABSENT 로 이유를 말함) | `GET·PATCH /api/ai-cart/drafts/{id}` (`{version, changes}`). ✕ `REMOVE_ITEM(productId)`, 칩 `SET_SLOT_STATE(AUTO)`, [처음 추천으로 되돌리기] `RESET_MENU(draftMenuId)`. 버튼으로 고치면 시트를 닫지 않고 장바구니로 돌아가 맨 위 NoticeBanner 에 바뀐 내용을 한 줄로 보인다 (대화 기록에도 남김). 완제품으로·직접 요리로·고정 풀기는 버튼 없이 대화로만. 바꾸기 답은 응답의 `removedItems`(이유: ALLERGY 들어 있음 / UNCONFIRMED 표시 없음 / 품절 …)·`addedProductIds`·새로 생긴 `missingSlots` 로 코드가 만든다 (`changeReply`). 바뀐 것 먼저, 못 담은 이유·뺀 이유는 끝에. ↻ 다른 상품: 묶음인데 대신할 다른 묶음이 없으면 [재료별로 보기] 를 바로, 완제품인데 비슷한 완제품이 없으면 "비슷한 완제품을 못 찾았어요" 만 (정렬 칩 숨김). 409 `DRAFT_VERSION` 은 다시 조회. 장바구니가 있을 때 입력하면 대화 API 전까지 "시트에서 ↻·✕로" 안내만 |
| A2-1 | 알레르기 바꾸기 (시트 안 화면) | (AiCartPage 안) | — | BaseButton(‹ 장바구니), **AllergenPicker**(**BaseChip suggested**), **OptionCard** ×2 | (알레르기) `GET /api/allergens`. 적용 `SET_ALLERGIES`, "내 정보에도 저장"이면 먼저 `PUT /api/users/me/allergens` |
| A2-2 | 후보 화면 (시트 안, ↻) | (AiCartPage 안) | — | BaseButton(‹ 장바구니), BaseChip(tone="outline": 가장 저렴·할인 중·용량 큼·함량 높음), **DraftAlternativeOption** ×5 + [후보 더 보기] | 재료 상품: `GET /api/ai-cart/menu-ingredients/{menuIngredientId}/candidates?allergies=&excludeProductIds=&size=20&cursor=`. 완제품: substitutes 의 readyMeals, 묶음: partials 중 이 상품과 같은 재료를 대신하는 것. 묶음은 [재료별로 보기] → 재료마다 추천 상품 1개 (재료 후보 API) · ↻ 로 다른 후보 · ✕ 로 빼기(빠진 재료) · 못 찾은 재료 · 총액 변화 → [재료별로 바꾸기] (고른 상품마다 `PIN`, 뺀 재료 `SET_SLOT_STATE(OFF)`, 못 찾은 재료 `SET_SLOT_STATE(AUTO)`, 한 요청). allergies 는 초안의 알레르기 이름 (비면 `allergies=`). 기준 칩 정렬은 화면 코드 (`sortAlternatives`). [이걸로 바꾸기] 때 빠지거나 겹치는 재료가 있으면 SectionCard(danger) 로 빠지는 재료·필수 여부·더 들어 있는 재료·겹친 상품 [빼기]/[둘 다 두기] (BaseChip)·총액 변화를 보이고 [유지]/[바꾸기] (`swapPreview`, 겹친 상품 빼기는 같은 PATCH 에 `REMOVE_ITEM`). 고르기 `PIN(slotId, productId)` (지금 상품이 덮는 칸 중 하나) 후 시트를 닫고 답을 보인다, 되돌리기 `UNPIN(slotId)` |
| — | 장바구니에 담기 · 담은 뒤 | (AiCartPage 안) | — | SectionCard(brand-soft), BaseButton | `POST /api/ai-cart/drafts/{id}/commit` (`{version}`). 이미 장바구니에 있던 상품은 묻지 않고 채소니 묶음으로 옮겨진다 (수량은 더하지 않음) — 담기 전 장바구니와 비교해 답에 알린다. 성공하면 [장바구니로] / [바로 결제하기] = 담은 장바구니 행으로 `POST /api/orders` |
| — | AI 장보기 내역 | `/ai-cart/history` (로그인 필요) | AiCartHistoryPage | AppHeader(back), **DraftHistoryRow** | `GET /api/ai-cart/drafts?cursor=&size=`. 작성 중만 [이 장바구니로 대화하기]. `message` 가 null 인 옛 초안은 "{메뉴} 장보기" 가 제목 |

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
