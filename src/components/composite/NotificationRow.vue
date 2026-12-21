<script setup lang="ts">
/**
 * 알림 목록의 한 줄. 안 읽은 알림은 연한 초록 배경과 점으로 구분한다.
 * 누르면 알림 종류에 맞는 화면으로 간다 (RESTOCK → 상품 상세). 종류 → 아이콘·이동할 곳 매핑은 여기서만 한다.
 * 데이터: (알림) GET /api/users/me/notifications
 */
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import type { NotificationResponse } from '@/types/domain'
import { notificationLink } from '@/utils/notificationLink'
import { kstDateTime } from '@/utils/format'
import BaseIcon, { type IconName } from '@/components/base/BaseIcon.vue'

const props = defineProps<{
  /** 알림 한 건 */
  notification: NotificationResponse
}>()

defineEmits<{
  /** 눌렀다 (읽음 처리용) */
  select: []
}>()

const ICON: Record<string, IconName> = { RESTOCK: 'box' }
const icon = computed(() => ICON[props.notification.type] ?? 'bell')
</script>

<template>
  <RouterLink
    :to="notificationLink(notification) ?? '/notifications'"
    class="notification-row"
    :class="{ 'notification-row--unread': !notification.read }"
    @click="$emit('select')"
  >
    <span class="notification-row__icon" aria-hidden="true"><BaseIcon :name="icon" :size="20" /></span>
    <span class="notification-row__text">
      <span class="notification-row__title">
        {{ notification.title }}
        <span v-if="!notification.read" class="notification-row__dot" role="img" aria-label="안 읽음" />
      </span>
      <span class="notification-row__message">{{ notification.message }}</span>
      <time class="notification-row__time tabular" :datetime="`${notification.createdAt}+09:00`">{{ kstDateTime(notification.createdAt) }}</time>
    </span>
  </RouterLink>
</template>

<style scoped>
.notification-row {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-3-5) var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
  color: inherit;
  text-decoration: none;
}

.notification-row--unread {
  background: var(--color-bg-brand-soft);
}

.notification-row__icon {
  flex: 0 0 auto;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-round);
  background: var(--color-bg-app);
  color: var(--color-text-brand);
}

.notification-row__text {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-tight);
}

.notification-row__title {
  display: flex;
  align-items: center;
  gap: var(--space-1-5);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  color: var(--color-text-secondary);
}

.notification-row__dot {
  width: 7px;
  height: 7px;
  border-radius: var(--radius-round);
  background: var(--color-sale);
}

.notification-row__message {
  font-size: var(--text-md);
  font-weight: var(--weight-semibold);
  overflow-wrap: anywhere;
}

.notification-row__time {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
</style>
