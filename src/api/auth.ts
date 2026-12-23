/** 인증·회원 API */
import { API } from './endpoints'
import { authHttp, http } from './http'
import type { UserResponse } from '@/types/domain'

/** 카카오 인가 코드(1회용)로 로그인. 첫 로그인이면 자동 가입된다 */
export const loginWithKakaoCode = async (authorizationCode: string) =>
  (await authHttp.post<{ accessToken: string }>(API.auth.kakao, { authorizationCode })).data.accessToken

/** 리프레시 토큰 폐기 + 쿠키 삭제 */
export const requestLogout = () => authHttp.post(API.auth.logout)

/** 회원 탈퇴. 응답이 리프레시 쿠키를 지우므로 이 요청만 withCredentials를 켠다 */
export const requestWithdraw = () => http.delete(API.me, { withCredentials: true })

export const fetchMe = async () => (await http.get<UserResponse>(API.me)).data
