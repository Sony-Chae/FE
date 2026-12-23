<script setup lang="ts">
/**
 * 01 로그인 — 비로그인으로 앱을 열면 처음 나오는 화면 (router/index.ts). "둘러보기"를 누르면 홈으로 간다.
 * 카카오 버튼 → 카카오 인가 페이지 → /oauth/kakao(KakaoCallbackPage)에서 로그인 → ?redirect= 화면으로.
 * LoginIntro가 3D 로고와 눈을 깜빡이는 채소니 캐릭터를 보여 준다.
 * API(회원): 없음 (인가 코드 교환은 콜백 화면이 한다)
 */
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { isKakaoConfigured, startKakaoLogin } from '@/api/kakao'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import PageLayout from '@/components/layout/PageLayout.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import LoginIntro from '@/components/composite/LoginIntro.vue'
import BaseIcon from '@/components/base/BaseIcon.vue'
const route = useRoute()
/** 로그인 뒤 돌아갈 앱 안 경로. 다른 사이트 주소는 받지 않는다 */
const redirect = computed(() => {
  const to = route.query.redirect
  return typeof to === 'string' && /^\/(?![/\\])/.test(to) ? to : '/'
})

/**
 * 왜 이 화면으로 왔는지 한 줄로 알린다 (utils/loginRoute가 reason을 붙인다).
 * 키가 없으면 로그인 자체가 막히므로 그 안내가 먼저다.
 * 만료와 "로그인이 필요함"을 같은 문구로 쓰면 "방금까지 되던데?"가 된다.
 */
const notice = computed(() => {
  if (!isKakaoConfigured) return '.env.local에 VITE_KAKAO_CLIENT_ID를 넣어야 로그인할 수 있어요.'
  if (route.query.reason === 'session-expired') return '로그인이 풀렸어요. 다시 로그인해 주세요.'
  if (route.query.reason === 'withdrawn') return '탈퇴가 완료됐어요. 그동안 이용해 주셔서 감사합니다.'
  if (route.query.reason === 'auth-required') return '로그인하면 이어서 진행할 수 있어요.'
  return ''
})
</script>

<template>
  <PageLayout background="cream" :padded="false">
    <LoginIntro />

    <div class="login__actions">
      <NoticeBanner v-if="notice" dot>{{ notice }}</NoticeBanner>
      <BaseButton variant="kakao" block :disabled="!isKakaoConfigured" @click="startKakaoLogin(redirect)">
        <template #icon><BaseIcon name="kakao" :size="20" /></template>
        카카오로 3초 만에 시작하기
      </BaseButton>
      <BaseButton variant="outline" size="md" block to="/">로그인 없이 둘러보기</BaseButton>
    </div>
  </PageLayout>
</template>

<style scoped>
.login__actions {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: 0 var(--space-6) calc(var(--space-10) + var(--safe-bottom));
}
</style>
