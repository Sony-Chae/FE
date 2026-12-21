# 마트앱 — Frontend (사용 설명서)

Vue 3 + TypeScript + Vite로 만든 채소니 모바일 웹앱입니다.

- [UI 리팩토링 기록과 유지보수 절차](../docs/ui-refactor.md)에서 문제, 원인, 전후 수치와 수정 위치를 확인할 수 있습니다.
- [화면과 API 대응표](docs/screen-map.md)와 [Storybook 사용 규칙](src/docs/Guide.mdx)을 함께 참고하세요.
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
| `npm run check:ui` | 페이지 구성, 기본 폼 요소 직접 사용, 컴포넌트 계층, 스토리 누락 검사 |
| `npm run lint:style` | check:ui 실행 후 색상·페이지 배치·간격·선택자 규칙 검사 |
| `npm run build` | 타입 검사 + 프로덕션 빌드 |
| `npm run build-storybook` | 정적 Storybook 빌드 (배포·공유용) |

> Node 20 이상. Storybook은 AI 기능(MCP)이 아직 프리뷰라 `10.6.9`로 고정했습니다. 올릴 때는 팀이 같이 올리세요.
> 브라우저 개발자 도구에서 모바일 크기(390×844)로 보면 캔버스와 같은 모양입니다.

## 2. 화면 둘러보기

**백엔드(`http://localhost:8080`)를 먼저 켜세요.** 모든 화면이 실제 API를 씁니다.
주문·결제 화면은 주소를 직접 치지 말고 **장바구니에서 시작**하세요 — 주문서는 `POST /api/orders` 로 만들어지고
그 id로 이동합니다 (고정된 주문 번호가 없습니다).

| 주소 | 캔버스 | 보이는 것 |
|---|---|---|
| `/login` | 01 | 카카오 로그인 (비로그인으로 `/`를 처음 열면 여기부터) |
| `/` | 02 | 채소니 AI 장보기 · 쿠폰 배너 슬라이드(5초 자동) · 카테고리 · 많이 팔린 TOP 10 · 할인 상품 |
| `/ai-cart` · `/ai-cart/history` | A1 | AI 장보기 대화 · 장바구니 초안 · 이전 내역 |
| `/search` | S1 | 검색 · 자동완성 · 최근/인기 검색어 |
| `/products` · `/products?keyword=두부` | — | 상품 목록 / 검색 결과 |
| `/products/{id}` | D1 | 상품 상세 · 쿠폰 받기 · 장바구니 담기 / 바로 구매 |
| `/cart` | C1 · C2 | 장바구니 / 비었을 때 (로그인 필요) |
| 장바구니 → **주문하기** | O1 · P1 · P5 · O2 · 13 | 주문서 — 쿠폰 시트(여러 장) · 결제 수단 · 잔액 부족 → 충전 후 결제 · 만료 시트 |
| 주문서 → **결제하기** | P4 · P4-T | 결제 완료 (잔액 / 토스) |
| 결제 실패 시 | P11 | 품절 · 만료 · 쿠폰 불가 · 승인 거절을 코드로 갈라 다른 문구 |
| `/wallet` · `/wallet/charge` | P6 · P7 | 지갑 잔액·거래 내역 / 직접 충전 (토스 결제창) |
| 충전 후 복귀 | P3 → P4 · P8 · P9 | 승인 처리 중 → 완료 / 확인 중 / 충전됐지만 결제 실패 |
| `/orders` · `/orders/{id}` | 08 · 09 | 주문내역·주문 취소 탭 / 주문 상세와 취소 요청 |
| `/coupons` · `/coupons/today` | 10 | 쿠폰함(로그인 필요) / 쿠폰 받기 |
| `/notifications` | — | 알림 목록 (로그인 필요). 헤더의 종에서 연다 |
| `/my` | — | 내 정보 · 쇼핑(주문내역·쿠폰함) · 건강 정보 · 알림 켜기/끄기 · 로그아웃 (로그인 필요) |

로그인이 필요한 화면·행동은 **먼저 물어보고** 로그인으로 보냅니다 (바로 튕기지 않습니다).
하단 탭은 **홈 · AI 장보기 · 지갑 · 마이**입니다. 주문내역과 쿠폰함은 **마이 → 쇼핑**에서 엽니다. AI 장보기에서는 입력창이 하단을 차지합니다. 타임세일 화면·탭은 이 레포에 없습니다.

주문 관리의 **주문 취소** 탭은 취소된 주문을 조회합니다. 취소 요청은 주문 상세에서 합니다.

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

**계약은 백엔드가 진실입니다.** 백엔드를 띄우고 Swagger(`http://localhost:8080/v3/api-docs`)를 보세요.
기획 문서나 Notion 명세는 구현보다 먼저 쓰인 것이라 어긋날 수 있습니다.

| 무엇 | 어디 |
|---|---|
| 경로·요청/응답·에러 코드 | 백엔드 Swagger `/v3/api-docs` |
| 화면 ↔ API 대응 | [`docs/screen-map.md`](docs/screen-map.md) |
| 서버가 왜 그렇게 동작하는지 | 백엔드 저장소 `engineering/` |

연동할 때 지킬 것은 `CLAUDE.md` 4절에 모아 뒀습니다. 여기서 두 번 적지 않습니다 — 두 곳에 적으면 한 곳이 조용히 낡습니다.

- 계약(경로·요청/응답·에러 코드)은 **백엔드 Swagger(`/v3/api-docs`)와 [`docs/screen-map.md`](docs/screen-map.md)** 가 기준입니다.
- http 클라이언트는 `src/api/http.ts` 하나입니다. 액세스 토큰은 메모리에만 두고, 만료되면 리프레시 쿠키로 재발급받아 한 번 다시 보냅니다.
- 각 페이지 상단 JSDoc에 그 화면이 호출하는 API가 적혀 있습니다.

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
| `stories-preview` | 변경한 스토리의 미리보기 URL 조회 후 브라우저에서 확인 |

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
- [ ] 같은 데이터와 너비로 변경 전후 스토리와 실제 화면 비교
- [ ] 사용 규칙과 화면 대응표에 바뀐 역할·경로 반영
- [ ] `npm run typecheck && npm run lint:style`
- [ ] `npm run build && npm run build-storybook`

## 8. 문제 해결

| 증상 | 확인 |
|---|---|
| `/mcp`에 `mart-storybook`이 failed | `npm run storybook`이 켜져 있는지, 포트가 6006인지 |
| `docs-list`에 새 컴포넌트가 없음 | `.stories.ts`를 만들었는지 (story가 있어야 매니페스트에 들어감) |
| 컴포넌트 설명이 비어 있음 | stories의 `const meta` 바로 위에 `/** … */`가 있는지 |
| 다른 호스트명으로 접속 | `.storybook/main.ts`의 `core.allowedHosts`에 추가 |
| 글꼴이 다르게 보임 | Google Fonts(Noto Sans KR·Inter)를 CDN으로 불러옵니다. 오프라인이면 시스템 글꼴로 대체됩니다 |

## 9. 배포 (Vercel)

`develop` 을 Vercel 에 연결해 배포한다. 빌드 설정은 Vite 기본값(`npm run build` → `dist`)을 쓴다.

| 환경 변수 | 값 |
|---|---|
| `VITE_API_BASE` | `https://api.chaesony.store` |
| `VITE_KAKAO_CLIENT_ID` | 백엔드 `KAKAO_CLIENT_ID` 와 같은 값 |
| `VITE_KAKAO_REDIRECT_URI` | `https://www.chaesony.store/oauth/kakao` (백엔드 `.env`, 카카오 콘솔과 같아야 함) |
| `VITE_TOSS_CLIENT_KEY` | 백엔드 `TOSS_SECRET_KEY`(`test_sk_`) 와 짝인 **API 개별 연동 키** `test_ck_`. 결제위젯 키(`test_gck_`)를 넣으면 결제창이 안 뜬다 (`NOT_SUPPORTED_WIDGET_KEY`) |

- 빌드할 때 들어가는 값이라 **바꾸면 다시 배포해야** 적용된다.
- `vercel.json` 은 파일이 없는 경로를 `index.html` 로 보낸다. 없으면 `/oauth/kakao` 로 바로 들어올 때 404 가 난다.
- 프론트 주소가 바뀌면 백엔드 `.env` 의 `CORS_ALLOWED_ORIGINS` 도 바꾼다.
