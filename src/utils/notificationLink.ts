import type { NotificationResponse } from '@/types/domain'

/**
 * 알림을 눌렀을 때 갈 주소. targetId의 뜻은 종류마다 다르다. 모르는 종류면 undefined
 * - RESTOCK: 상품 id → 상품 상세
 * - AI_CART_DRAFT_READY · AI_CART_DRAFT_FAILED: 초안 id → AI 장보기에서 그 초안을 다시 그림
 */
export const notificationLink = (n: NotificationResponse) => {
  if (n.targetId === null) return undefined
  if (n.type === 'RESTOCK') return `/products/${n.targetId}`
  if (n.type === 'AI_CART_DRAFT_READY' || n.type === 'AI_CART_DRAFT_FAILED') return `/ai-cart?draftId=${n.targetId}`
  return undefined
}
