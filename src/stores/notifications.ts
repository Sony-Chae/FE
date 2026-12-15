import { ref, shallowRef, watch } from 'vue'
import { defineStore } from 'pinia'
import { fetchUnreadCount, listenNotifications, readAllNotifications, readNotification } from '@/api/notifications'
import { useAuthStore } from '@/stores/auth'
import type { NotificationResponse } from '@/types/domain'

/** 다시 연결하기까지 기다리는 시간. 실패할 때마다 두 배로 늘린다 */
const RETRY_MIN_MS = 1_000
const RETRY_MAX_MS = 60_000

/**
 * 알림. 헤더 종의 안 읽은 수와 방금 온 알림을 모든 화면이 같이 본다.
 * - 로그인했고 화면이 보이는 동안에만 실시간으로 연결한다. 안 보이는 탭까지 연결하면 브라우저의 서버당 연결 수(6개)를 다 쓴다.
 * - 끊긴 동안 온 알림은 다시 오지 않으므로, 연결될 때마다 안 읽은 수를 다시 조회한다.
 */
export const useNotificationStore = defineStore('notifications', () => {
  const auth = useAuthStore()
  const unread = ref(0)
  /** 방금 실시간으로 온 알림 */
  const latest = shallowRef<NotificationResponse | null>(null)

  /** 연결될 때마다 1씩 오른다. 끊긴 동안 온 알림을 목록이 다시 확인하는 데 쓴다 */
  const connections = ref(0)

  let connection: AbortController | null = null

  /** 배지는 부가 정보라서 실패하면 전 값을 그대로 둔다 */
  const refreshUnread = async () => {
    const count = await fetchUnreadCount().catch(() => null)
    if (count !== null && auth.isLoggedIn) unread.value = count
  }

  const connect = async () => {
    if (connection || !auth.isLoggedIn || document.hidden) return
    const mine = new AbortController()
    connection = mine
    let delay = RETRY_MIN_MS
    while (!mine.signal.aborted) {
      await listenNotifications(mine.signal, {
        connected: () => {
          delay = RETRY_MIN_MS
          connections.value++
          refreshUnread()
        },
        notification: (n) => {
          unread.value++
          latest.value = n
        },
      }).catch(() => {})
      if (mine.signal.aborted) return
      // 서버가 다시 켜질 때 모두가 한꺼번에 연결하지 않게 조금씩 어긋나게 한다
      await new Promise((resolve) => setTimeout(resolve, delay * (1 + Math.random() / 2)))
      delay = Math.min(delay * 2, RETRY_MAX_MS)
    }
  }
  const disconnect = () => {
    connection?.abort()
    connection = null
  }

  /** 읽음 처리. 화면에는 먼저 반영하고, 실패하면 서버의 수로 맞춘다 */
  const read = async (n: NotificationResponse) => {
    if (n.read) return
    unread.value = Math.max(0, unread.value - 1)
    await readNotification(n.notificationId).catch(refreshUnread)
  }

  /** 모두 읽음. 실패하면 던진다 (알림 화면에서 알린다) */
  const readAll = async () => {
    await readAllNotifications()
    unread.value = 0
  }

  document.addEventListener('visibilitychange', () => (document.hidden ? disconnect() : connect()))
  watch(
    () => auth.isLoggedIn,
    (loggedIn) => {
      disconnect()
      unread.value = 0
      latest.value = null
      if (loggedIn) connect()
    },
    { immediate: true },
  )

  return { unread, latest, connections, read, readAll }
})
