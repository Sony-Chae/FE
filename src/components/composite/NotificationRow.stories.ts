import type { Meta, StoryObj } from '@storybook/vue3-vite'
import NotificationRow from './NotificationRow.vue'

/**
 * 알림 목록의 한 줄. 안 읽은 알림은 연한 초록 배경과 점으로 구분한다.
 * 누르면 알림 종류에 맞는 화면으로 간다 (RESTOCK → 상품 상세). 종류 → 아이콘·이동할 곳 매핑은 여기서만 한다.
 * 데이터: (알림) GET /api/users/me/notifications
 */
const meta = {
  title: 'Composite/NotificationRow',
  component: NotificationRow,
  args: {
    notification: {
      notificationId: 1,
      type: 'RESTOCK',
      title: '재입고 알림',
      message: "'국산콩 두부' 상품이 다시 들어왔어요.",
      targetId: 101,
      read: false,
      createdAt: '2026-12-15T23:50:00',
    },
  },
} satisfies Meta<typeof NotificationRow>

export default meta
type Story = StoryObj<typeof meta>

export const Unread: Story = {}
export const Read: Story = { args: { notification: { ...meta.args.notification, read: true } } }
