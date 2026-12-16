<script setup lang="ts">
/**
 * 01 로그인 — 비로그인으로 앱을 열면 처음 나오는 화면 (router/index.ts). "둘러보기"를 누르면 홈으로 간다.
 * 카카오 버튼 → 카카오 인가 페이지 → /oauth/kakao(KakaoCallbackPage)에서 로그인 → ?redirect= 화면으로.
 * 로고는 src/assets/login-logo.(png|webp|jpg|svg)를 넣으면 나온다. 없으면 글자로 대신한다.
 * API(회원): 없음 (인가 코드 교환은 콜백 화면이 한다)
 */
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { isKakaoConfigured, startKakaoLogin } from '@/api/kakao'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import PageLayout from '@/components/layout/PageLayout.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseBadge from '@/components/base/BaseBadge.vue'
import BaseIcon from '@/components/base/BaseIcon.vue'
import illustration from '@/assets/login-illustration.svg'

/** 파일이 아직 없어도 빌드가 깨지지 않도록 glob으로 찾는다 */
const logo = Object.values(
  import.meta.glob<string>('@/assets/login-logo.{png,webp,jpg,svg}', { eager: true, query: '?url', import: 'default' }),
)[0]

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
  if (route.query.reason === 'auth-required') return '로그인하면 이어서 진행할 수 있어요.'
  return ''
})
</script>

<template>
  <PageLayout background="brand" :padded="false">
    <span class="login__deco login__deco--a" aria-hidden="true" />
    <span class="login__deco login__deco--b" aria-hidden="true" />

    <div class="login__intro">
      <h1 class="login__logo" :class="{ 'login__logo--image': logo }">
        <img v-if="logo" :src="logo" alt="채소니" class="login__logo-img" />
        <template v-else>채소니</template>
      </h1>
      <BaseBadge tone="highlight" shape="pill" dot class="login__tag">건강·식단 맞춤형 AI 장보기</BaseBadge>
      <p class="login__copy">너에게 맞는 건강한 식단이 궁금하니?<br />이 <em>채소니</em>? 저 <em>채소니</em>?</p>
    </div>

    <div class="login__art"><img :src="illustration" alt="" class="login__art-img" /></div>

    <div class="login__actions">
      <NoticeBanner v-if="notice" dot>{{ notice }}</NoticeBanner>
      <BaseButton variant="kakao" block :disabled="!isKakaoConfigured" @click="startKakaoLogin(redirect)">
        <template #icon><BaseIcon name="kakao" :size="20" /></template>
        카카오로 3초 만에 시작하기
      </BaseButton>
      <BaseButton variant="ghost" size="md" block to="/" class="login__guest">로그인 없이 둘러보기</BaseButton>
    </div>
  </PageLayout>
</template>

<style scoped>
.login__deco {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

.login__deco--a {
  width: 420px;
  height: 420px;
  top: -120px;
  right: -160px;
  background: var(--color-brand-light);
}

.login__deco--b {
  width: 260px;
  height: 260px;
  top: 300px;
  left: -120px;
  background: var(--color-highlight);
  opacity: 0.18;
}

.login__intro {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 0 var(--space-7);
}

.login__tag {
  align-self: flex-start;
}

.login__tag :deep(.base-badge__dot) {
  background: var(--color-brand);
}

.login__logo {
  padding-top: 72px;
  font-family: var(--font-display);
  font-weight: var(--weight-regular);
  font-size: var(--text-display-lg);
  line-height: var(--leading-tight);
}

/* 로고 이미지는 배경이 투명하고 화면 너비에 맞춰져 있다. 캐릭터가 화면 위 끝에 매달린 모습이 되도록 여백 없이 붙인다 */
.login__logo--image {
  margin: 0 calc(-1 * var(--space-7));
  padding-top: 0;
}

.login__logo-img {
  display: block;
  width: 100%;
  height: auto;
}

.login__copy {
  font-size: 20px;
  font-weight: var(--weight-bold);
  line-height: 1.45;
}

.login__copy em {
  font-style: normal;
  color: var(--color-highlight);
}

.login__art {
  position: relative;
  flex: 1 1 0;
  min-height: 110px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 로고가 커서 남는 높이가 작으면 그림이 줄어든다 */
.login__art-img {
  position: absolute;
  width: 82%;
  height: 100%;
  object-fit: contain;
}

.login__actions {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: 0 var(--space-6) calc(40px + var(--safe-bottom));
}

.login__guest {
  color: var(--color-text-on-brand-muted);
}
</style>
