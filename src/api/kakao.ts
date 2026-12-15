/**
 * 카카오 인가 페이지로 보내고 돌아온 요청을 확인한다.
 * 로그인 전에 만든 state를 sessionStorage에 두었다가 콜백에서 비교해, 다른 사람이 만든 콜백 링크를 막는다.
 */
const STATE_KEY = 'kakao-login'

const clientId = import.meta.env.VITE_KAKAO_CLIENT_ID
/** 백엔드 KAKAO_REDIRECT_URI, 카카오 개발자 콘솔 등록 값과 글자까지 같아야 한다 */
const redirectUri = import.meta.env.VITE_KAKAO_REDIRECT_URI ?? 'http://localhost:5173/oauth/kakao'

export const isKakaoConfigured = Boolean(clientId)

/** 카카오 로그인 화면으로 이동. redirect는 로그인 뒤 돌아갈 앱 안 경로 */
export const startKakaoLogin = (redirect: string) => {
  const state = crypto.randomUUID()
  sessionStorage.setItem(STATE_KEY, JSON.stringify({ state, redirect }))
  const query = new URLSearchParams({ client_id: clientId ?? '', redirect_uri: redirectUri, response_type: 'code', state })
  window.location.assign(`https://kauth.kakao.com/oauth/authorize?${query}`)
}

/** 콜백의 state가 맞으면 돌아갈 경로를, 아니면 null을 준다. 한 번 쓰면 지운다 */
export const finishKakaoLogin = (state: unknown): string | null => {
  const saved = sessionStorage.getItem(STATE_KEY)
  sessionStorage.removeItem(STATE_KEY)
  if (!saved) return null
  const { state: expected, redirect } = JSON.parse(saved) as { state: string; redirect: string }
  return state === expected ? redirect : null
}
