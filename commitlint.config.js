/** Conventional Commits 기본 프리셋 — feat: subject 형식 (백엔드와 같음) */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // subject가 영어 대문자 낱말로 시작하는 것을 허용한다 (README, API, Storybook …)
    'subject-case': [0],
  },
}
