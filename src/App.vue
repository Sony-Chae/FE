<script setup lang="ts">
import { watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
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
</script>

<template>
  <RouterView />
</template>
