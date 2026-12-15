<script setup lang="ts">
/**
 * 마이 (하단 탭 "마이") — 내 정보, 알림 켜기·끄기, 로그아웃. 로그인해야 들어올 수 있다.
 * API
 * - (회원) GET /api/users/me, POST /api/auth/logout
 * - (알림) GET·PUT /api/users/me/notification-settings
 */
import { onMounted, ref } from 'vue'
import { toApiError } from '@/api/http'
import { fetchNotificationEnabled, updateNotificationEnabled } from '@/api/notifications'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseSwitch from '@/components/base/BaseSwitch.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import { useRouter } from 'vue-router'

const router = useRouter()
const notifications = useNotificationStore()

const auth = useAuthStore()
const error = ref('')
const leaving = ref(false)

const run = async (action: () => Promise<unknown>) => {
  error.value = ''
  try {
    await action()
  } catch (e) {
    error.value = toApiError(e).message
  }
}

const logout = async () => {
  leaving.value = true
  // 성공하면 App.vue가 로그인 화면으로 보낸다
  await run(auth.logout)
  leaving.value = false
}

/* ---------- 알림 설정 ---------- */
/** null이면 아직 모른다 */
const enabled = ref<boolean | null>(null)
const saving = ref(false)
const toggle = async (next: boolean) => {
  const before = enabled.value
  enabled.value = next
  saving.value = true
  await run(async () => {
    try {
      enabled.value = await updateNotificationEnabled(next)
    } catch (e) {
      enabled.value = before
      throw e
    }
  })
  saving.value = false
}

onMounted(() =>
  run(() =>
    Promise.all([
      auth.loadUser(),
      fetchNotificationEnabled().then((value) => {
        enabled.value = value
      }),
    ]),
  ),
)
</script>

<template>
  <PageLayout>
    <template #header><AppHeader variant="title" title="마이" show-notice :notice-count="notifications.unread" @notice-click="router.push('/notifications')" /></template>

    <NoticeBanner v-if="error" dot>{{ error }}</NoticeBanner>

    <SectionCard v-if="auth.user" :title="`${auth.user.nickname ?? '회원'}님`">
      <SummaryRow v-if="auth.user.email" label="이메일" :value="auth.user.email" />
      <SummaryRow label="로그인 방식" :value="auth.user.provider === 'KAKAO' ? '카카오' : auth.user.provider" />
    </SectionCard>

    <SectionCard v-if="enabled !== null" title="알림">
      <BaseSwitch
        :model-value="enabled"
        label="재입고 알림"
        :description="enabled ? '신청한 상품이 다시 들어오면 알려 드려요' : '꺼져 있는 동안 들어온 상품은 알려 드리지 않아요'"
        :disabled="saving"
        @update:model-value="toggle"
      />
    </SectionCard>

    <BaseButton variant="outline" block :disabled="leaving" @click="logout">로그아웃</BaseButton>

    <template #footer><BottomTabBar /></template>
  </PageLayout>
</template>
