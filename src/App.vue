<script setup lang="ts">
import { useTemplateRef, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseToast from '@/components/base/BaseToast.vue'
import BottomSheet from '@/components/composite/BottomSheet.vue'
import { useCouponOpenAlert } from '@/composables/useCouponOpenAlert'
import { useAuthStore } from '@/stores/auth'
import { useLoginPromptStore } from '@/stores/loginPrompt'
import { useNotificationStore } from '@/stores/notifications'
import { loginRoute } from '@/utils/loginRoute'
import { notificationLink } from '@/utils/notificationLink'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

/** 쓰는 도중에 로그인이 풀리거나(재발급 실패) 탈퇴하면 로그인이 필요한 화면에서 내보낸다 */
watch(
  () => auth.isLoggedIn,
  (loggedIn) => {
    if (!loggedIn && route.meta.requiresAuth) router.replace(loginRoute(route.fullPath, auth.withdrawn ? 'withdrawn' : 'session-expired'))
  },
)

/* ---------- 로그인이 필요할 때 묻는 창 ---------- */

const loginPrompt = useLoginPromptStore()
const goLogin = () => {
  const to = loginPrompt.target
  loginPrompt.close()
  if (to) router.push(loginRoute(to))
}

/* ---------- 앱 전체 토스트. meta.quiet 화면(로그인·결제·쿠폰 받기)에는 띄우지 않는다 ---------- */

const toast = useTemplateRef<InstanceType<typeof BaseToast>>('toast')
useCouponOpenAlert((c) => toast.value?.show(`${c.hour}시 쿠폰이 열렸어요`, '/coupons/today', { linkLabel: '받으러 가기' }))

/** 알림 목록을 보고 있으면 목록에 바로 나오고, 그 상품을 보고 있으면 화면이 새로 바뀌므로 띄우지 않는다 */
const notifications = useNotificationStore()
watch(
  () => notifications.latest,
  (n) => {
    if (n && route.name !== 'notifications' && route.path !== notificationLink(n)) toast.value?.show(n.message, notificationLink(n))
  },
)
</script>

<template>
  <RouterView />
  <BaseToast v-if="!route.meta.quiet" ref="toast" placement="top" :duration="6000" />
  <BottomSheet
    :open="loginPrompt.isOpen"
    label="로그인이 필요해요"
    @update:open="loginPrompt.close()"
  >
    <h2 class="login-prompt__title">로그인이 필요한 서비스예요</h2>
    <p class="login-prompt__copy">로그인하면 이어서 진행할 수 있어요.</p>
    <div class="login-prompt__actions">
      <BaseButton variant="outline" block @click="loginPrompt.close()">다음에</BaseButton>
      <BaseButton variant="primary" block @click="goLogin">로그인하러 가기</BaseButton>
    </div>
  </BottomSheet>
</template>

<style scoped>
.login-prompt__title {
  margin: 0 0 var(--space-2);
  font-size: var(--text-lg);
}

.login-prompt__copy {
  margin: 0 0 var(--space-5);
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
}

.login-prompt__actions {
  display: flex;
  gap: var(--space-3);
}
</style>
