import type { NotificationResponse } from '@/types/domain'

/** 알림을 눌렀을 때 갈 주소. targetId의 뜻은 종류마다 다르다. 모르는 종류면 undefined */
export const notificationLink = (n: NotificationResponse) =>
  n.type === 'RESTOCK' && n.targetId !== null ? `/products/${n.targetId}` : undefined
