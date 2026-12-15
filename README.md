# 마트앱 — Frontend (사용 설명서)

Vue 3 + TypeScript + Vite 모바일 웹앱입니다. 들어 있는 것:

- 캔버스 **디자인 v2**에서 뽑은 디자인 시스템 (토큰 + 컴포넌트 45개, 모두 Storybook story 포함)
- 화면 14개 (로그인·홈·상품 상세·장바구니·주문서·배송지·충전·결제 완료·잔액·주문 내역/상세·쿠폰함)
- Claude Code용 지침서(`CLAUDE.md`), 스킬 2개(`make-screen`, `add-component`), Storybook MCP 연결

## 1. 실행

```bash
npm install
cp .env.example .env.local   # VITE_KAKAO_CLIENT_ID 채우기 (백엔드 .env의 KAKAO_CLIENT_ID와 같은 값)
npm run dev            # 앱  → http://localhost:5173
npm run storybook      # 디자인 시스템 + MCP → http://localhost:6006
```

| 명령 | 하는 일 |
|---|---|
| `npm run typecheck` | vue-tsc 타입 검사 |
| `npm run lint:style` | 하드코딩 색(hex·색 이름·rgb) 검사 |
| `npm run build` | 타입 검사 + 프로덕션 빌드 |
| `npm run build-storybook` | 정적 Storybook 빌드 (배포·공유용) |

> Node 20 이상. Storybook은 AI 기능(MCP)이 아직 프리뷰라 `10.6.9`로 고정했습니다. 올릴 때는 팀이 같이 올리세요.
> 브라우저 개발자 도구에서 모바일 크기(390×844)로 보면 캔버스와 같은 모양입니다.

## 2. 화면 둘러보기 (목업 상태 전환)

로그인·상품·쿠폰·장바구니 화면은 백엔드(`http://localhost:8080`)를 켜야 데이터가 나옵니다.
주문·결제·잔액은 API 연결 전이라 `src/mocks/data.ts`의 목업으로 그립니다. 쿼리로 상태를 바꿔 각 캔버스 보드를 볼 수 있습니다.

| 주소 | 캔버스 | 보이는 것 |
|---|---|---|
| `/login` | 01 | 카카오 로그인 (비로그인으로 `/`를 처음 열면 여기부터) |
| `/` | 02 | 쿠폰 배너 슬라이드(5초 자동) · 카테고리 · 많이 팔린 TOP 10 · 할인 상품 |
| `/search` | S1 | 검색 · 자동완성 · 최근/인기 검색어 |
| `/products` · `/products?keyword=두부` | — | 상품 목록 / 검색 결과 |
| `/products/1` | D1 | 상품 상세 · 쿠폰 받기 · 장바구니/바로 구매 |
| `/cart` | C1 · C2 | 장바구니 / 비었을 때 (로그인 필요) |
| `/orders/48213/checkout` | O1 + P1 | 주문서 · 쿠폰 적용 · 결제 수단(잔액 / 토스 바로) · 잔액 부족 → 충전 후 결제 |
| `/orders/48213/checkout?state=enough` | P5 | 잔액 충분 → 바로 결제 |
| `/orders/48213/checkout?state=none` | O1 | 쿠폰 없음 |
| 주문서에서 쿠폰 줄 누르기 | O2 | 쿠폰 선택 시트 |
| `/orders/48213/checkout?state=expired` | 13 | 주문서 만료 시트 (실제로는 생성 후 30분) |
| `/addresses?orderId=48213` | 11 | 배송지 선택 |
| `/charges/success` | P3 → P4 | 충전 승인 → 결제 완료 |
| `/charges/success?result=pending` | P8 | 확인 중 (202) |
| `/charges/success?result=charged-not-paid` | P9 | 충전됨·결제 실패 |
| `/charges/fail` | P10 | 충전 실패 |
| `/payments/success?orderId=48213` | P4 | 결제 완료 · 잔액 결제 |
| `/payments/success?orderId=48213&method=toss` | P4-T | 결제 완료 · 토스 바로 결제 |
| `/payments/fail?orderId=48213&method=toss` | P11 | 결제 직전 품절 (돈 안 나감) |
| `/wallet` · `/wallet/charge` | P6 · P7 | 잔액·거래 내역 / 직접 충전 |
| `/orders` · `/orders/48213` | 08 · 09 | 주문 내역 / 주문 상세·취소 |
| `/coupons` · `/coupons/today` | 10 | 쿠폰함(로그인 필요) / 쿠폰 받기 |
| `/notifications` | — | 알림 목록 (로그인 필요). 헤더의 종에서 연다 |
| `/my` | — | 내 정보 · 알림 켜기/끄기 · 로그아웃 (로그인 필요) |

하단 탭은 **홈 · 쿠폰 · 주문 · 잔액 · 마이** 5개입니다. 타임세일 화면·탭은 이 레포에 없습니다.

화면별 컴포넌트·API 대응 전체: [`docs/screen-map.md`](docs/screen-map.md)

## 3. 구조와 원칙

```
src/styles/tokens.css   색·간격·둥글기·글자 크기의 유일한 정의 위치
src/components/
  base/       도메인을 모르는 최소 단위 (BaseButton, BaseCarousel, QuantityStepper …)
  composite/  도메인 표현 (PriceTag, CouponBanner, WalletPanel, CartItemRow …)
  layout/     페이지 틀 (PageLayout, AppHeader, BottomTabBar, BottomCTA)
src/pages/              화면 = 위 컴포넌트 조립 + 데이터 연결
src/composables/        useCountdown (서버 시각 기준 남은 시간)
src/api/endpoints.ts    API 경로. 호출 함수는 같은 폴더의 도메인별 파일
src/types/domain.ts     응답 타입
src/mocks/data.ts       목업
```

- **토큰 2계층**: primitive(`--green-600`) → semantic(`--color-brand`). 컴포넌트는 semantic만 씁니다. 브랜드 색을 바꿀 때 tokens.css 한 곳만 고치면 됩니다.
- **린트로 강제**: `.vue`의 `<style>`에 `#fff`, `red`, `rgb()`를 쓰면 stylelint가 에러를 냅니다. 지침서는 "대체로" 지키는 것이고, 린트는 "반드시" 지켜지게 하는 장치입니다.
- **페이지는 조립만**: 페이지 `<style>`에는 배치(flex/gap/padding)만 둡니다. 화면마다 다르게 그리고 싶은 게 생기면 컴포넌트에 prop을 추가합니다. (예: AppHeader `showCart`, SummaryRow `valueTone`, PriceTag `layout`)
- **색의 의미**: 초록 = 일반 행동, 노랑·주황(`--color-promo*`) = 쿠폰 홍보, 빨강 = 할인 금액·위험.

## 4. API 연동

구현 순서와 장애 대응은 [마트앱 설계 문서](https://claude.ai/artifact/FHpvDsbBMcRmswYai1Ekfm), 기능 범위는 마트앱 프로젝트 기획서를 기준으로 해요.

| 도메인 | API 위치 |
|---|---|
| 결제·잔액·충전(토스) | Notion > API 명세서 > 결제 |
| 주문·장바구니 | Notion > API 명세서 > 주문 |
| 재고·재입고 알림·TOP 5 | Notion > API 명세서 > 재고 |
| 상품 / 쿠폰 / 회원 | 각 도메인 명세 (endpoints.ts에 "(상품)" 등으로 표시) |

연동할 때 지킬 것 (자세한 건 `CLAUDE.md` 4절):

- 금액은 서버가 계산하고, 프론트는 응답의 `amounts`를 그대로 표시합니다.
- 주문 생성·결제는 `Idempotency-Key` 헤더(시도마다 새 UUID)를 붙입니다.
- 사용자 ID는 URL에 넣지 않습니다 (토큰에서 꺼냄).
- 남은 시간은 `useCountdown(target, { serverTime })`. API가 주는 `serverTime`을 넘기면 기기 시계가 틀려도 모두 같은 시간을 봅니다.
- 각 페이지 상단 JSDoc에 그 화면이 호출할 API가 있고, 연동할 곳에 `TODO`가 있습니다.
- http 클라이언트는 `src/api/http.ts` 하나입니다. 액세스 토큰은 메모리에만 두고, 만료되면 리프레시 쿠키로 재발급받아 한 번 다시 보냅니다.

## 5. Storybook MCP 연결 (Claude Code)

Storybook의 `@storybook/addon-mcp`는 dev 서버가 켜져 있는 동안 `http://localhost:6006/mcp`에 MCP 서버를 엽니다.
Claude는 여기서 컴포넌트 목록·props·사용 예시를 **소스를 추측하지 않고 조회**합니다.

### 동작 원리

1. 각 `.vue`의 props/emits/slots와 JSDoc 주석을 `vue-component-meta`가 추출합니다.
2. 각 `.stories.ts`의 `const meta` 위 JSDoc이 컴포넌트 설명이 되고, story들이 사용 예시가 됩니다.
3. 이 둘이 **컴포넌트 매니페스트**로 합쳐지고(`features.componentsManifest`), MCP 도구가 이를 읽어 줍니다.

그래서 **주석을 잘 쓰는 것 = Claude가 컴포넌트를 잘 쓰게 하는 것**입니다.

### 연결 방법

1. 터미널 1: `npm run storybook` (켜 둡니다)
2. 터미널 2: `frontend/` 폴더에서 `claude` 실행
3. 처음 한 번 `.mcp.json`의 `mart-storybook` 서버를 승인합니다.
4. Claude Code에서 `/mcp` → `mart-storybook`이 connected인지 확인합니다.

> **레포 루트에서 `claude`를 실행하는 경우**: `.mcp.json`은 Claude를 실행한 폴더 기준으로 읽힙니다.
> 루트에서 쓰려면 `frontend/.mcp.json`을 루트로 옮기거나, 루트에서 아래를 한 번 실행하세요.
>
> ```bash
> claude mcp add --transport http mart-storybook http://localhost:6006/mcp --scope project
> ```
>
> `frontend/CLAUDE.md`는 Claude가 `frontend/` 안의 파일을 다룰 때 자동으로 함께 읽힙니다.

### 쓸 수 있는 MCP 도구

| 도구 | 용도 |
|---|---|
| `docs-list` | 컴포넌트·문서 목록과 한 줄 설명 |
| `docs-show` | 한 컴포넌트의 props·events·stories 코드 |
| `docs-show-story` | 특정 story 하나의 코드 |
| `stories-find-by-component` | 어떤 컴포넌트를 쓰는 story 찾기 |
| `get-storybook-story-instructions` | 이 프로젝트의 story 작성 규칙 |
| `stories-preview` | 바꾼 컴포넌트를 렌더링해 확인 |

Storybook 사이드바: `Guide/사용 규칙`(컴포넌트 고르기 표) → `Base` / `Composite` / `Layout` / `TimeSale`(타임세일 화면용).

## 6. Claude Code 스킬

`.claude/skills/`에 두 개가 있어요. 슬래시 명령을 외울 필요 없이, 요청 내용을 보고 Claude가 알아서 불러와요.

| 스킬 | 언제 | 하는 일 |
|---|---|---|
| `make-screen` | 화면 사진·캔버스 캡처를 첨부하고 "이 화면 만들어 줘" | 컴포넌트 매핑표를 먼저 보여 주고, 확인 후 페이지·라우트·screen-map 작성 |
| `add-component` | "이런 컴포넌트 필요해", 기존 컴포넌트에 기능 추가 | 재사용 가능 여부 판단 → JSDoc·story·Guide 표까지 같이 작성 |

두 스킬 모두 Storybook MCP가 켜져 있어야 정확해요(`npm run storybook`).

## 7. 컴포넌트 추가·수정 체크리스트

(`add-component` 스킬이 이 순서를 따라요)

- [ ] 기존 컴포넌트에 prop/variant를 추가해서 해결할 수 없는지 먼저 확인
- [ ] `<script setup>` 맨 위 JSDoc: 무엇이고 언제 쓰는지, 데이터 출처 API
- [ ] 모든 prop·emit·slot에 한 줄 JSDoc
- [ ] 같은 폴더에 `.stories.ts`, `const meta` 위에 컴포넌트 설명 JSDoc
- [ ] 상태·variant별 story
- [ ] 색·간격은 토큰만 (`npm run lint:style`)
- [ ] `npm run typecheck`

## 8. 문제 해결

| 증상 | 확인 |
|---|---|
| `/mcp`에 `mart-storybook`이 failed | `npm run storybook`이 켜져 있는지, 포트가 6006인지 |
| `docs-list`에 새 컴포넌트가 없음 | `.stories.ts`를 만들었는지 (story가 있어야 매니페스트에 들어감) |
| 컴포넌트 설명이 비어 있음 | stories의 `const meta` 바로 위에 `/** … */`가 있는지 |
| 다른 호스트명으로 접속 | `.storybook/main.ts`의 `core.allowedHosts`에 추가 |
| 글꼴이 다르게 보임 | Google Fonts(Noto Sans KR·Inter)를 CDN으로 불러옵니다. 오프라인이면 시스템 글꼴로 대체됩니다 |
