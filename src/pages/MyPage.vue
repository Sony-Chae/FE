<script setup lang="ts">
/**
 * 마이 (하단 탭 "마이") — 내 정보와 로그아웃. 로그인해야 들어올 수 있다.
 * API(회원): GET /api/users/me, POST /api/auth/logout
 */
import { onMounted, ref } from 'vue'
import { toApiError } from '@/api/http'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import { useAuthStore } from '@/stores/auth'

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

onMounted(() => run(auth.loadUser))
</script>

<template>
  <PageLayout>
    <template #header><AppHeader variant="title" title="마이" /></template>

    <NoticeBanner v-if="error" dot>{{ error }}</NoticeBanner>

    <SectionCard v-if="auth.user" :title="`${auth.user.nickname ?? '회원'}님`">
      <SummaryRow v-if="auth.user.email" label="이메일" :value="auth.user.email" />
      <SummaryRow label="로그인 방식" :value="auth.user.provider === 'KAKAO' ? '카카오' : auth.user.provider" />
    </SectionCard>

    <BaseButton variant="outline" block :disabled="leaving" @click="logout">로그아웃</BaseButton>

    <template #footer><BottomTabBar /></template>
  </PageLayout>
</template>
