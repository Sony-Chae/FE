<script setup lang="ts">
import { useTemplateRef, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import BaseToast from '@/components/base/BaseToast.vue'
import { useCouponOpenAlert } from '@/composables/useCouponOpenAlert'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import { notificationLink } from '@/utils/notificationLink'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

/** 쓰는 도중에 로그인이 풀리면(재발급 실패) 로그인이 필요한 화면에서 내보낸다 */
watch(
  () => auth.isLoggedIn,
  (loggedIn) => {
    if (!loggedIn && route.meta.requiresAuth) router.replace({ name: 'login', query: { redirect: route.fullPath } })
  },
)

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
</template>
