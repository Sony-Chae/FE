# 작업 규칙

## 커밋 메시지

```
[type] subject (#이슈번호)
```

```
[feat] 선착순 쿠폰 발급 API 구현 (#12)
[docs] 화면별 컴포넌트 매핑표 갱신
```

- **subject**: 한글로 "무엇을 했는지" 간단히. **50자 이내, 마침표 없음**
- **(#번호)**: 이슈가 있을 때만 붙인다. 없으면 생략
- `Co-Authored-By:` 같은 공동 작성자 줄과 AI 서명은 넣지 않는다

| type | 언제 |
|---|---|
| `feat` | 기능 추가 |
| `fix` | 버그 수정 |
| `docs` | 문서·주석만 바뀜 |
| `style` | 동작은 그대로, 스타일·포맷만 |
| `refactor` | 동작은 그대로, 구조 변경 |
| `test` | 테스트 |
| `chore` | 빌드·설정·의존성 |

머지 커밋(`Merge …`)과 되돌리기(`Revert …`)는 검사하지 않는다.

### 검사는 훅이 한다

`.githooks/commit-msg`가 커밋할 때 위 규칙을 확인하고, 틀리면 커밋을 막는다.
`npm install`을 하면 훅 경로가 자동으로 설정된다. 직접 설정하려면:

```bash
git config core.hooksPath .githooks
```

규칙을 바꿀 때는 이 문서와 `.githooks/commit-msg`를 같이 고친다.

## 코드 규칙

`CLAUDE.md`에 있다 — 토큰만 쓰기, 페이지는 조립만, 컴포넌트 추가 체크리스트.
`npm run typecheck`와 `npm run lint:style`을 통과시킨 뒤 커밋한다.
