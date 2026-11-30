---
name: make-screen
description: 화면 사진·캔버스 캡처·와이어프레임을 받아 이 레포의 디자인 시스템 컴포넌트로 Vue 페이지를 조립할 때 쓴다. "이 화면 만들어 줘", "페이지 추가", 화면 이미지 첨부 요청에 사용.
---

# 화면 만들기

첨부된 화면을 Vue 페이지로 만든다. 루트 `CLAUDE.md`의 규칙(토큰만, 페이지는 조립만, 담당 범위)을 따른다.

## 순서

1. **컴포넌트 목록 확인**: Storybook MCP `docs-list`. MCP가 연결 안 돼 있으면 "`npm run storybook`을 먼저 실행해 주세요"라고 말하고 멈춘다.
2. **범위 확인**: 타임세일 화면이면 만들지 않고 "타임세일은 담당자가 따로 붙인다"고 알린다.
3. **매핑표 작성**: 화면을 위에서 아래로 훑어 표로 만든다.

   | 화면 요소 | 컴포넌트 (props) | 비고 |
   |---|---|---|
   | 상단 뒤로가기 + 제목 | AppHeader (title, back-to) | |
   | ??? | **없음 → 새로 만듦** / **기존 X에 prop 추가** | 이유 |

4. **매핑표를 보여 주고 확인을 받은 뒤** 진행한다. 확인 없이 큰 화면을 한 번에 만들지 않는다.
5. 쓸 컴포넌트마다 `docs-show`로 props·slots·events를 확인한다. 추측하지 않는다.
6. `docs/screen-map.md`에 행을, `src/router/index.ts`에 라우트를 추가한다. 탭 루트 화면이면 `meta.tab`.
7. `src/pages/`에 페이지를 만든다.
   - 상단 JSDoc: 캔버스 보드 번호(예: C1, O1, P6), 호출할 API 목록(담당 표시: 나 / 상품 / 쿠폰 / 회원), 쿼리 파라미터
   - 데이터는 `src/mocks/data.ts`, 연동할 곳에 `TODO: await api...` 주석
   - `<style scoped>`에는 배치(flex, gap, padding)만
8. 새 컴포넌트가 필요하면 `add-component` 스킬 순서를 따른다.
9. `npm run typecheck && npm run lint:style` 통과 후, 바뀐 파일과 새 컴포넌트를 요약한다.

## 자주 하는 실수

- 페이지에서 버튼·뱃지·가격을 직접 마크업 → 컴포넌트에 prop 추가로 해결
- 금액을 프론트에서 계산해 서버로 보냄 → 서버 응답 `amounts`를 그대로 표시
- 남은 시간을 `setInterval`로 직접 감산 → `useCountdown(target, { serverTime })`
- 결제 실패 후 자동 재결제 → 바뀐 금액을 보여 주고 사용자가 다시 누르게 함
