---
name: add-component
description: 디자인 시스템에 새 컴포넌트를 추가하거나 기존 컴포넌트에 prop·variant를 더할 때 쓴다. Storybook story와 JSDoc까지 함께 만들어 MCP 매니페스트에 바로 잡히게 한다.
---

# 컴포넌트 추가·수정

## 먼저 판단

1. `docs-list`로 비슷한 컴포넌트가 있는지 본다.
2. 비슷한 게 있으면 **새로 만들지 않고 prop·variant를 추가**한다.
   (예: 결제 수단 카드 안의 잔액 → WalletPanel `embedded`, 외부 링크 버튼 → BaseButton `href`)
3. 위치를 고른다.
   - `base/`: 도메인을 모르는 최소 단위. 다른 base만 import
   - `composite/`: base 조합 + 도메인 표현. `@/types/domain` 타입 사용
   - `layout/`: 페이지 틀

## 만들 때

1. `<script setup lang="ts">` 맨 위 JSDoc: 무엇이고 언제 쓰는지, 데이터가 어느 API에서 오는지, 상태별 모양.
2. 모든 prop·emit·slot에 한 줄 JSDoc (`vue-component-meta`가 읽어 매니페스트에 넣는다).
3. 스타일은 `var(--color-*)` 등 semantic 토큰만. 없으면 `src/styles/tokens.css`에 semantic 토큰을 추가.
   쿠폰 홍보는 `--color-promo*`, 일반 행동은 brand(초록), 할인·위험은 빨강.
4. 같은 폴더에 `이름.stories.ts`:
   - `const meta` 바로 위에 컴포넌트 JSDoc 첫 문단을 **그대로** 복사
   - 상태·variant마다 story 하나씩 (예: Available / Claimed / SoldOut)
   - 묶어 쓰는 컴포넌트는 `Group` story로 실제 사용 예
5. 터치 영역 44px(`--size-touch`), 버튼은 `<button>`, 이동은 `RouterLink`, 라디오는 `<input type="radio">` + `<label>`.
6. `stories-preview`로 렌더 확인 → `npm run typecheck && npm run lint:style`.
7. `src/docs/Guide.mdx`의 "화면 요소 → 컴포넌트" 표에 한 줄 추가.
