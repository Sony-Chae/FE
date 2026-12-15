<script setup lang="ts">
import { useTemplateRef, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import BaseToast from '@/components/base/BaseToast.vue'
import { useCouponOpenAlert } from '@/composables/useCouponOpenAlert'
import { useAuthStore } from '@/stores/auth'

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

/** 쿠폰이 열리면 어느 화면에 있든 알린다. meta.quiet 화면(로그인·결제·쿠폰 받기)에는 토스트가 없다 */
const toast = useTemplateRef<InstanceType<typeof BaseToast>>('toast')
useCouponOpenAlert((c) => toast.value?.show(`${c.hour}시 쿠폰이 열렸어요`, '/coupons/today'))
</script>

<template>
  <RouterView />
  <BaseToast v-if="!route.meta.quiet" ref="toast" placement="top" action-label="받으러 가기" :duration="6000" />
</template>
