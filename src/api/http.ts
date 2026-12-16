/**
 * http 클라이언트 (axios 인스턴스 하나) — 인증 헤더와 토큰 재발급을 여기서만 처리한다.
 *
 * 백엔드 인증 방식 (SonChae README "인증")
 * - 액세스 토큰(15분)은 메모리에만 둔다. localStorage에 저장하지 않는다.
 * - 리프레시 토큰(14일)은 HttpOnly 쿠키. /api/auth/** 요청에만 withCredentials로 실어 보낸다.
 * - 재발급할 때마다 리프레시 토큰이 교체되므로, 동시에 두 번 부르면 하나는 실패한다
 *   → 한 탭 안에서는 진행 중인 요청을 같이 쓰고, 여러 탭은 navigator.locks로 순서를 세운다.
 */
import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { API } from './endpoints'
import type { ApiErrorBody } from '@/types/domain'

const baseURL = import.meta.env.VITE_API_BASE ?? 'http://localhost:8080'

/** 인증 API 전용. 쿠키를 싣고, 아래 인터셉터(헤더·재시도)를 타지 않는다 */
export const authHttp = axios.create({ baseURL, withCredentials: true, timeout: 10_000 })

/** 그 밖의 모든 API */
export const http = axios.create({ baseURL, timeout: 10_000 })

/* ---------- 액세스 토큰 (메모리) ---------- */

let accessToken: string | null = null
/** 이 시각(기기 기준)부터는 미리 재발급받는다 */
let refreshAt = Infinity
let onSessionLost = () => {}

/** 토큰의 유효 길이(exp - iat)를 받은 시각에 더한다. 기기 시계가 틀려도 어긋나지 않는다 */
const refreshTimeOf = (token: string) => {
  try {
    const { exp, iat } = JSON.parse(atob(token.split('.')[1]!.replace(/-/g, '+').replace(/_/g, '/')))
    return Number.isFinite(exp - iat) ? Date.now() + (exp - iat - 30) * 1000 : Infinity
  } catch {
    return Infinity
  }
}

export const setAccessToken = (token: string | null) => {
  accessToken = token
  refreshAt = token ? refreshTimeOf(token) : Infinity
}

/** 재발급까지 실패해 로그인이 풀렸을 때 부를 함수 (auth 스토어가 등록한다) */
export const setSessionLostHandler = (handler: () => void) => {
  onSessionLost = handler
}

/* ---------- 재발급 ---------- */

let reissuing: Promise<string> | null = null

const requestReissue = async () => {
  const { data } = await authHttp.post<{ accessToken: string }>(API.auth.reissue, undefined, { timeout: 5_000 })
  return data.accessToken
}

/** 리프레시 쿠키로 액세스 토큰을 다시 받는다. 쿠키가 없거나 만료면 401로 실패한다 */
export const reissue = () => {
  reissuing ??= (async () => {
    const token = await (navigator.locks ? navigator.locks.request('mart-auth-reissue', requestReissue) : requestReissue())
    setAccessToken(token)
    return token
  })().finally(() => {
    reissuing = null
  })
  return reissuing
}

const isUnauthorized = (e: unknown) => axios.isAxiosError(e) && e.response?.status === 401

/** 재발급하고, 다시 로그인해야 하는 상태(401)면 로그인이 풀렸다고 알린다 */
const renew = async () => {
  try {
    return await reissue()
  } catch (e) {
    if (isUnauthorized(e)) {
      setAccessToken(null)
      onSessionLost()
    }
    throw e
  }
}

http.interceptors.request.use(async (config) => {
  // 공개 API는 만료된 토큰을 보내도 401 없이 비로그인으로 응답한다(오늘의 쿠폰 issued=null).
  // 그래서 401을 기다리지 않고 만료 직전에 미리 바꾼다. 실패하면 있는 그대로 보낸다.
  if (accessToken && Date.now() >= refreshAt) await renew().catch(() => {})
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

http.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as (InternalAxiosRequestConfig & { retried?: boolean }) | undefined
  if (!config || config.retried || error.response?.status !== 401 || !accessToken) throw error
  config.retried = true
  await renew().catch(() => {
    throw error
  })
  return http(config)
})

/* ---------- 에러 ---------- */

/**
 * **실패가 아니라 "아직 모른다"** — 결제·충전·취소에서 서버도 결과를 확정하지 못한 상태다(503).
 *
 * 외부 PG 응답이 유실되면 서버는 성공도 실패도 단정하지 않고 뒤에서 대사로 맞춘다.
 * 이걸 실패 화면으로 보내면 **성공한 결제를 실패로 알리게 된다.**
 * "확인 중"으로 보여 주고 다시 결제하지 말라고 안내한 뒤,
 * 주문 상태(`GET /api/orders/{id}`)나 잔액(`GET /api/wallet`)을 다시 조회해 확인한다.
 */
export const isPendingResult = (e: unknown) => axios.isAxiosError(e) && e.response?.status === 503

/** 실패를 화면에 쓸 모양으로 바꾼다. 서버에 닿지 못했으면 code가 NETWORK */
export const toApiError = (e: unknown): ApiErrorBody => {
  if (axios.isAxiosError<ApiErrorBody>(e) && e.response?.data?.code) return e.response.data
  return { code: 'NETWORK', message: '서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.' }
}
