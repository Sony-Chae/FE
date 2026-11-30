<script setup lang="ts">
/**
 * 01 로그인 (회원 담당 API · 프론트는 나)
 * API
 * - GET /oauth2/authorization/kakao — 소셜 로그인 시작 (브라우저 이동)
 * - GET /login/oauth2/code/kakao — 콜백, 자체 토큰 발급
 * - POST /auth/refresh — 액세스 토큰 재발급
 */
import PageLayout from '@/components/layout/PageLayout.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseBadge from '@/components/base/BaseBadge.vue'
import BaseIcon from '@/components/base/BaseIcon.vue'

const loginWithKakao = () => {
  // TODO: window.location.href = `${import.meta.env.VITE_API_BASE}/oauth2/authorization/kakao`
}
</script>

<template>
  <PageLayout background="brand" :padded="false">
    <span class="login__deco login__deco--a" aria-hidden="true" />
    <span class="login__deco login__deco--b" aria-hidden="true" />

    <div class="login__intro">
      <BaseBadge tone="highlight" shape="pill" class="login__tag">밤 11시 전 주문하면 내일 아침 도착</BaseBadge>
      <h1 class="login__logo">[마트앱]</h1>
      <p class="login__copy">오늘 장보기,<br />내일 아침 7시 전 <em>문 앞까지</em></p>
    </div>

    <div class="login__art" aria-hidden="true" />

    <div class="login__actions">
      <BaseButton variant="kakao" block @click="loginWithKakao">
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
  padding: 72px var(--space-7) 0;
}

.login__tag :deep(.base-badge__dot) {
  background: var(--color-sale);
}

.login__logo {
  font-family: var(--font-display);
  font-weight: var(--weight-regular);
  font-size: var(--text-display-lg);
  line-height: var(--leading-tight);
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

/* 일러스트 자리 — 디자이너 에셋으로 교체 */
.login__art {
  flex: 1 1 auto;
  min-height: 200px;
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
