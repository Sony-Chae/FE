# 프론트엔드 작업 지침 (마트앱)

Vue 3 + TypeScript + Vite 모바일 웹앱. 디자인 원본은 캔버스 **디자인 v2**, 디자인 시스템은 Storybook에 문서화되어 있고 MCP로 조회할 수 있다.

## 0. 시작 전 확인

- UI 변경 전 [리팩토링 기록과 이후 작업 방법](../docs/ui-refactor.md)을 읽고, 영향 받는 화면과 유지할 상태를 기록한다.

- Storybook MCP(`mart-storybook`)가 연결되어 있는지 확인한다. 연결이 안 되어 있으면 사용자에게
  "`npm run storybook`을 먼저 실행해 주세요"라고 말하고, 그동안은 `src/components/**/*.vue`의 JSDoc을 읽는다.
- 컴포넌트의 props·사용법 질문은 소스 추측이 아니라 MCP `docs-list` / `docs-show`로 답한다.
- 화면 ↔ 라우트 ↔ 컴포넌트 ↔ API 대응은 `docs/screen-map.md`가 기준이다.
- 결제·재고·쿠폰의 처리 순서와 장애 대응은 [마트앱 설계 문서](https://claude.ai/artifact/FHpvDsbBMcRmswYai1Ekfm)가 기준이다.
- 마트앱 노션 문서는 `mart-notion` MCP(마트앱 전용 워크스페이스)로만 읽고 쓴다. 개인 워크스페이스용 Notion 커넥터에는 마트앱 문서를 만들지 않는다.
  - 마트앱 노션의 시작 페이지: https://app.notion.com/p/4268475ef07a8083ae99c64f0e8b8565 (새 문서는 이 페이지 아래에 만든다)
- 화면 만들기는 `make-screen` 스킬, 컴포넌트 추가는 `add-component` 스킬 순서를 따른다 (`.claude/skills/`).

## 1. 작업 범위 (중요)

| 영역 | 이 레포에서 |
|---|---|
| 결제·잔액·충전, 주문, 장바구니, 재고, 피드/순위 | API 설계·구현 + 화면 |
| 상품, 쿠폰, 회원(로그인·배송지) | 화면만 (API는 해당 도메인 명세를 따름) |
| 타임세일 | **손대지 않음**. 화면·탭이 이 레포에 없다. Storybook `TimeSale/` 컴포넌트만 남아 있다 |

- 상품·쿠폰·회원 API의 경로·응답을 임의로 정하지 않는다. 필요하면 `endpoints.ts`에 "(상품)" 같은 표시와 함께 가정한 경로를 두고 사용자에게 알린다.
- 타임세일 관련 요청이 오면 "타임세일은 이 레포 범위가 아니다"라고 확인부터 한다.
- 동시 조회수(ViewerBadge)는 팀 합의 전이다. 화면에 넣지 않는다.

## 2. 화면 요청(사진·캔버스)을 받았을 때 순서

1. `docs-list`로 사용 가능한 컴포넌트 목록을 본다.
2. **코드를 쓰기 전에** 아래 형식의 매핑표를 먼저 보여 준다.

   | 화면 요소 | 사용할 컴포넌트 (props) | 비고 |
   |---|---|---|
   | 상단 뒤로가기 + 제목 | AppHeader (variant="back") | |
   | 정가 취소선 + 할인가 | PriceTag (layout="stacked") | |
   | ??? | **없음 → 새로 만듦** | 이유 |

3. 매핑에 쓸 컴포넌트마다 `docs-show`로 정확한 props·slots·events를 확인한다.
4. `docs/screen-map.md`에서 그 화면의 API를 확인하고, 페이지 상단 JSDoc에 API 목록을 적는다.
5. 페이지를 조립한다 (아래 규칙).
6. `stories-preview`가 반환한 주소를 열고 기존 상태와 새 상태를 같은 너비에서 비교한다. 공통 토큰을 바꿨다면 사용하는 화면도 확인한다.
7. `npm run typecheck && npm run lint:style`을 실행한다. lint:style에 포함된 `check:ui`는 스토리 파일과 export의 존재를 확인한다. 실제 렌더링은 별도로 확인한다.
8. `npm run build && npm run build-storybook`으로 두 빌드를 확인하고 변경한 역할과 진입 경로를 Guide와 화면 대응표에 반영한다.

## 3. 반드시 지킬 규칙

**재사용 우선**
- 이미 있는 컴포넌트로 표현할 수 있으면 새로 만들지 않는다. 비슷한데 조금 다르면 **새 컴포넌트가 아니라 기존 컴포넌트에 prop/variant를 추가**한다.
  (예: 행 오른쪽 금액 → PriceTag `layout="stacked"`, 빨간/초록 합계 → SummaryRow `valueTone`, 상세 헤더 장바구니 → AppHeader `showCart`)
- 페이지(`src/pages`) 안에서 버튼·뱃지·가격·카드 같은 UI를 직접 마크업하지 않는다.

**토큰만 사용**
- 색: `var(--color-*)` 같은 semantic 토큰만. hex(`#fff`), 색 이름(`red`), `rgb()`는 stylelint가 에러로 막는다.
- 간격 `--space-*`, 둥글기 `--radius-*`, 글자 크기 `--text-*`, 굵기 `--weight-*`.
- 원본은 `src/styles/tokens.css`. 필요한 토큰이 없으면 거기에 semantic 토큰을 추가하고, 컴포넌트에서 primitive(`--green-600`)를 직접 쓰지 않는다.
- 쿠폰 홍보는 `--color-promo*`(노랑·주황), 타임세일은 검정·빨강. 둘을 섞지 않는다.
- 인라인 `style=""`은 크기·진행률처럼 **값이 런타임에 계산되는 경우만** 허용.

**컴포넌트 계층**
- `base/`: 도메인을 모르는 최소 단위. 다른 base만 import 가능. (BaseButton, BaseCarousel, QuantityStepper …)
- `composite/`: base 조합 + 도메인 표현. `@/types/domain` 타입 사용. (WalletPanel, PaymentMethodOption, CouponReceiveCard, CartItemRow …)
- `layout/`: 페이지 틀. 모든 페이지는 `PageLayout`으로 감싼다.
- `pages/`: 조립 + 데이터 연결만. `<style scoped>`에는 배치(flex, gap, padding)만.

**새 컴포넌트를 만들 때**
- `<script setup lang="ts">` 맨 위에 JSDoc으로 "무엇이고 언제 쓰는지"를 쓴다. 데이터가 어느 API에서 오는지도 쓴다.
- 모든 prop·emit·slot에 한 줄 JSDoc을 단다. (이게 Storybook 매니페스트 → MCP로 그대로 들어간다)
- 같은 폴더에 `이름.stories.ts`를 만들고, `const meta` 위에 컴포넌트 JSDoc 첫 문단을 그대로 복사한다.
- 상태가 여러 개면 상태별 story를 하나씩 만든다 (예: CouponField Applied / Available / None).

**모바일 웹앱**
- 터치 영역 최소 44px(`--size-touch`). hover 대신 `:active`.
- 높이는 `100dvh`, 하단은 `--safe-bottom`(이미 BottomCTA/BottomTabBar에 들어 있음).
- 버튼은 `<button>`, 이동은 `RouterLink`(`BaseButton`의 `to`). div에 click 금지.
- 가격·시간 숫자는 `PriceTag` / `.tabular` 클래스.

## 4. 도메인 규칙 (API 연동할 때 특히)

계약(엔드포인트·요청/응답 필드·에러 코드)은 여기 적지 않는다. `docs/screen-map.md`의 API 열과
백엔드 Swagger(`/v3/api-docs`)가 기준이다. 여기에는 **프론트가 어길 수 있는 것**만 둔다.

- **금액은 서버가 계산한다.** 프론트는 orderId·수량·쿠폰 ID만 보내고 응답의 금액 필드를 그대로 표시한다.
  쿠폰 할인·배송비를 프론트에서 계산해 서버로 보내지 않는다. (장바구니 합계처럼 표시용으로만 더하는 건 괜찮다)
- **사용자 ID를 URL·쿼리에 넣지 않는다.** `/api/orders`, `/api/cart`, `/api/wallet`은 서버가 토큰에서 userId를 꺼낸다.
- **수량 변경은 최종값을 보낸다** (PATCH `{quantity: 3}`). 증감값을 보내면 연타·재시도 때 틀어진다.
- **PG에서 돌아온 값을 바꾸지 않는다.** successUrl이 받은 `paymentKey`·`amount`를 그대로 승인에 넘긴다.
  금액을 프론트에서 만들면 서버가 위조를 그대로 승인하게 된다.
  successUrl에 우리 식별자를 실을 때는 `orderId`가 아닌 이름(`order`)을 쓴다 — 토스가 자기 주문번호를
  같은 이름으로 덧붙여 겹친다.
- **실패해도 자동으로 다시 결제하지 않는다.** 금액·재고·쿠폰이 바뀌어 거절되면 다시 조회해 보여 주고
  **사용자가 다시 누르게 한다.**
- **503은 실패가 아니다.** 서버도 결과를 모르는 상태다. "확인 중"으로 보여 주고 다시 결제하지 말라고 안내한 뒤,
  주문 상태나 잔액을 다시 조회해 확인한다. 실패 화면으로 보내면 성공한 결제를 실패로 알리게 된다.
  판정은 `isPendingResult(e)` 한 곳에서 한다.
- **실패 처리는 세 곳에 나뉜다.** 401·네트워크는 `api/http.ts`, 위 판단은 여기, 화면별 코드→화면 매핑은
  `screen-map.md`의 그 화면 행.
- **남은 시간**은 `useCountdown`만 쓴다. `setInterval`로 직접 감산하지 않는다.
  서버가 남은 초를 주면(`secondsUntilExpire`·`secondsUntilOpen`) 그 값으로 센다 — 기기 시계를 믿지 않는다.
- **상태 → 뱃지 매핑**은 컴포넌트 한 곳에서만: 주문은 `OrderCard`, 원장은 `LedgerRow`.
- 버튼 색: 일반 주요 행동 `primary`(초록), 되돌리기 어려운 행동 `outline-danger`, 보조 `outline`/`ghost`.
  `sale`(빨강)은 타임세일 전용.

> 서버가 **왜** 그렇게 동작하는지(승인 전 재고 점유, 대사·복구 등)는 백엔드 저장소 `engineering/` 문서가 원본이다.
> 그 동작이 화면 문구를 바꾸는 경우에만 `screen-map.md`의 해당 화면 행에 메모로 적는다.

## 5. 폴더

```
src/
  styles/tokens.css      디자인 토큰 (유일한 색 정의 위치)
  components/base|composite|layout   디자인 시스템 (+ .stories.ts)
  composables/           useCountdown
  pages/                 화면 (라우트 = 캔버스 보드)
  router/index.ts        라우트, meta.tab = 하단 탭 활성 (home/wallet/my. /orders는 my 활성화. AI 장보기 화면은 하단 입력창 사용)
  types/domain.ts        API 응답 타입 (도메인별)
  mocks/data.ts          API 연결 전 목업 (금액은 캔버스 예시와 같음)
  api/endpoints.ts       API 경로 + 원칙
docs/screen-map.md       화면 → 컴포넌트 → API 매핑표
../docs/ui-refactor.md   UI 변경 전후 비교와 작업 절차
scripts/check-ui.mjs     페이지·컴포넌트·스토리 구조 검사
```

## 6. 하지 말 것

- `node_modules`, `storybook-static`, `dist` 수정
- 디자인 토큰 값을 임의로 바꾸기 (바꿔야 하면 사용자에게 먼저 묻기)
- 매핑표 확인 없이 큰 화면을 한 번에 생성하기
- 동시 조회수 heartbeat를 화면에 다시 붙이기 (합의 전)
- 타임세일 화면·탭을 이 레포에서 만들기
- http 클라이언트 계층(axios 인스턴스, 인터셉터)을 사용자 확인 없이 추가하기 — 인증 방식과 맞출 부분이 있다

## 7. 커밋

Conventional Commits 기본 프리셋을 쓴다. 형식은 `type: subject (#이슈번호)` 한 줄.
예: `feat: 선착순 쿠폰 발급 API 구현 (#12)` (백엔드 저장소와 같은 형식)

- subject는 한글로 "무엇을 했는지" 50자 안쪽, 마침표 없음
- 이슈 번호를 모르면 `(#번호)`를 생략한다. 번호를 추측하지 않는다
- type: `feat` `fix` `docs` `style` `refactor` `perf` `test` `build` `ci` `chore` `revert`
- **`Co-Authored-By:`와 AI 서명(`🤖 Generated with …`)을 넣지 않는다**
- `.husky/commit-msg` + `commitlint.config.js`가 검사한다 (`npm install` 때 훅이 자동 설정됨).
  규칙을 바꿀 때는 `commitlint.config.js`를 고치고 이 절도 같이 고친다
- 커밋 전에 `npm run typecheck`와 `npm run lint:style`을 통과시킨다
- **커밋과 push는 사용자에게 먼저 확인받는다.** 변경만 만들어 두고 물어본다
