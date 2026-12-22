<script setup lang="ts">
/**
 * 알림 목록 (홈 헤더의 종) — 로그인해야 들어올 수 있다. 최신순 커서 페이징(무한 스크롤).
 * 누르면 읽음 처리하고 대상 화면으로 간다. 보는 동안 온 알림은 맨 위에 바로 더한다.
 * API(알림): GET /api/users/me/notifications?cursor=, POST /api/users/me/notifications/{id}/read, POST …/read-all
 */
import BaseText from '@/components/base/BaseText.vue'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { fetchNotifications } from '@/api/notifications'
import { toApiError } from '@/api/http'
import PageLayout from '@/components/layout/PageLayout.vue'
import BaseLoading from '@/components/base/BaseLoading.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import NotificationRow from '@/components/composite/NotificationRow.vue'
import { useInfiniteList } from '@/composables/useInfiniteList'
import { useNotificationStore } from '@/stores/notifications'
import type { NotificationResponse } from '@/types/domain'

const store = useNotificationStore()
const bottom = useTemplateRef<HTMLElement>('bottom')
const { items, loading, loaded, error, loadMore } = useInfiniteList(fetchNotifications, bottom)
const hasUnread = computed(() => store.unread > 0 || items.value.some((n) => !n.read))

/** 목록에 없는 새 알림을 맨 위에 더한다 */
const prepend = (arrived: NotificationResponse[]) => {
  const known = new Set(items.value.map((n) => n.notificationId))
  const added = arrived.filter((n) => !known.has(n.notificationId))
  if (loaded.value && added.length) items.value = [...added, ...items.value]
}
watch(
  () => store.latest,
  (n) => n && prepend([n]),
)
/** 다시 연결되면 끊긴 동안 온 알림을 확인한다 */
watch(
  () => store.connections,
  async () => {
    const newest = items.value[0]?.notificationId ?? 0
    const page = await fetchNotifications().catch(() => null)
    if (page) prepend(page.content.filter((n) => n.notificationId > newest))
  },
)

const readError = ref('')
const reading = ref(false)
const readAll = async () => {
  readError.value = ''
  reading.value = true
  try {
    await store.readAll()
    items.value = items.value.map((n) => ({ ...n, read: true }))
  } catch (e) {
    readError.value = toApiError(e).message
  } finally {
    reading.value = false
  }
}
</script>

<template>
  <PageLayout>
    <template #header>
      <AppHeader title="알림">
        <template v-if="hasUnread" #actions>
          <BaseButton variant="ghost" size="sm" :disabled="reading" @click="readAll">모두 읽음</BaseButton>
        </template>
      </AppHeader>
    </template>

    <NoticeBanner v-if="readError" dot>{{ readError }}</NoticeBanner>
    <NotificationRow v-for="n in items" :key="n.notificationId" :notification="n" @select="store.read(n)" />

    <template v-if="error">
      <StatusHero panel compact title="알림을 불러오지 못했어요" icon="refresh" tone="neutral">{{ error }}</StatusHero>
      <BaseButton size="md" block @click="loadMore">다시 불러오기</BaseButton>
    </template>
    <BaseLoading v-else-if="loading" :mode="items.length ? 'inline' : 'rows'" :count="4" label="알림을 불러오고 있어요" />
    <BaseText v-else-if="loaded && !items.length" as="p" variant="status">
      아직 받은 알림이 없어요.<br />품절된 상품에서 재입고 알림을 신청해 보세요.
    </BaseText>
    <div ref="bottom" aria-hidden="true" />
  </PageLayout>
</template>
