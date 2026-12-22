<script setup lang="ts">
/**
 * 카카오 로그인 콜백 — 카카오가 /oauth/kakao?code=&state= 로 돌려보낸다.
 * 인가 코드를 서버에 넘겨 로그인한 뒤, 로그인 전에 보던 화면으로 바꿔치기(replace)한다.
 * 사용자가 카카오 화면에서 취소하면 code 대신 error가 온다.
 * API(회원): POST /api/auth/kakao { authorizationCode }
 */
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toApiError } from '@/api/http'
import { finishKakaoLogin } from '@/api/kakao'
import PageLayout from '@/components/layout/PageLayout.vue'
import BottomCTA from '@/components/layout/BottomCTA.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const error = ref('')

onMounted(async () => {
  const { code, state, error: denied } = route.query
  const redirect = finishKakaoLogin(state)
  if (denied) {
    error.value = '카카오 로그인을 취소했어요.'
    return
  }
  if (typeof code !== 'string' || redirect === null) {
    error.value = '로그인 요청이 만료됐어요. 처음부터 다시 시도해 주세요.'
    return
  }
  try {
    await auth.login(code)
    await router.replace(redirect)
  } catch (e) {
    error.value = toApiError(e).message
  }
})
</script>

<template>
  <PageLayout>
    <StatusHero panel v-if="!error" title="로그인하는 중이에요" icon="clock" tone="brand">잠시만 기다려 주세요.</StatusHero>
    <StatusHero panel v-else title="로그인하지 못했어요" icon="alert" tone="sale">{{ error }}</StatusHero>

    <template v-if="error" #footer>
      <BottomCTA direction="column">
        <BaseButton block to="/login">다시 로그인하기</BaseButton>
        <BaseButton variant="ghost" size="md" block to="/">홈으로</BaseButton>
      </BottomCTA>
    </template>
  </PageLayout>
</template>
