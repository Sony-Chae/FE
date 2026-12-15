/** 알림 API: 알림 목록·읽음·설정, 재입고 알림 신청, 실시간 연결(SSE) */
import { API } from './endpoints'
import { http } from './http'
import type { CursorPage, NotificationResponse } from '@/types/domain'

/** 내 알림 (최신순) */
export const fetchNotifications = async (cursor?: string) =>
  (await http.get<CursorPage<NotificationResponse>>(API.notifications.list, { params: { cursor } })).data

export const fetchUnreadCount = async () =>
  (await http.get<{ unreadCount: number }>(API.notifications.unreadCount)).data.unreadCount

export const readNotification = (notificationId: number) => http.post(API.notifications.read(notificationId))

export const readAllNotifications = () => http.post(API.notifications.readAll)

/** 알림을 받는지. 바꾼 적 없으면 true */
export const fetchNotificationEnabled = async () =>
  (await http.get<{ enabled: boolean }>(API.notifications.settings)).data.enabled

export const updateNotificationEnabled = async (enabled: boolean) =>
  (await http.put<{ enabled: boolean }>(API.notifications.settings, { enabled })).data.enabled

/* ---------- 재입고 알림 신청 ---------- */

export const fetchRestockSubscribed = async (productId: number) =>
  (await http.get<{ subscribed: boolean }>(API.products.restock(productId))).data.subscribed

/** 품절 상품만 신청할 수 있다. 입고되어 알림을 받으면 신청이 끝난다 */
export const subscribeRestock = (productId: number) => http.post(API.products.restock(productId))

export const unsubscribeRestock = (productId: number) => http.delete(API.products.restock(productId))

/* ---------- 실시간 연결 ---------- */

/** 서버가 20초마다 신호를 보낸다. 이만큼 조용하면 끊긴 연결로 본다 */
const SILENCE_MS = 50_000

/**
 * 실시간 알림에 연결하고, 연결이 끝날 때까지 기다린다. 서버가 10분마다 끊으므로 부르는 쪽에서 다시 연결한다.
 * 브라우저 기본 EventSource는 Authorization 헤더를 못 보내서 fetch로 읽는다. 토큰 재발급은 http.ts가 처리한다.
 */
export const listenNotifications = async (
  signal: AbortSignal,
  on: { connected: () => void; notification: (n: NotificationResponse) => void },
) => {
  const silence = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  const alive = () => {
    clearTimeout(timer)
    timer = setTimeout(() => silence.abort(), SILENCE_MS)
  }
  const stop = () => silence.abort()
  signal.addEventListener('abort', stop)
  try {
    if (signal.aborted) return
    alive()
    const { data } = await http.get<ReadableStream<Uint8Array>>(API.notifications.stream, {
      adapter: 'fetch',
      responseType: 'stream',
      headers: { Accept: 'text/event-stream' },
      timeout: 0,
      signal: silence.signal,
    })
    const reader = data.getReader()
    // 응답을 받은 뒤에 끊으면 읽기도 멈추게 한다
    silence.signal.addEventListener('abort', () => reader.cancel().catch(() => {}))
    const decoder = new TextDecoder()
    let buffer = ''
    for (;;) {
      const { done, value } = await reader.read()
      if (done) return
      alive()
      buffer += decoder.decode(value, { stream: true })
      const events = buffer.split(/\r?\n\r?\n/)
      buffer = events.pop()!
      for (const event of events) {
        const lines = event.split(/\r?\n/)
        const field = (name: string) =>
          lines.filter((l) => l.startsWith(`${name}:`)).map((l) => l.slice(name.length + 1).trimStart()).join('\n')
        if (field('event') === 'connected') on.connected()
        else if (field('event') === 'notification') on.notification(JSON.parse(field('data')))
      }
    }
  } finally {
    clearTimeout(timer)
    signal.removeEventListener('abort', stop)
  }
}
