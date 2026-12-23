import type { RouteLocationRaw } from 'vue-router'

/**
 * 로그인 화면으로 보낼 때 쓰는 경로. **왜 왔는지를 같이 넘긴다.**
 *
 * 이유 없이 보내면 사용자는 버그로 본다 — 담기를 눌렀을 뿐인데 로그인 화면이 뜨거나,
 * 쓰던 도중 갑자기 튕긴다. LoginPage가 reason을 읽어 안내 한 줄을 띄운다.
 *
 * 토스트가 아니라 도착한 화면이 설명하는 이유: /login은 `meta.quiet`이라
 * 앱 전체 토스트(BaseToast)가 렌더되지 않는다.
 *
 * @param from   로그인 후 돌아갈 현재 경로 (`route.fullPath`)
 * @param reason auth-required = 로그인이 필요한 화면·행동 / session-expired = 쓰던 중 풀림 / withdrawn = 회원 탈퇴 완료
 */
export const loginRoute = (
  from: string,
  reason: 'auth-required' | 'session-expired' | 'withdrawn' = 'auth-required',
): RouteLocationRaw => ({ name: 'login', query: { redirect: from, reason } })
