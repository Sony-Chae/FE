<script setup lang="ts">
/**
 * 로그인 화면의 3D 로고와 눈을 깜빡이는 채소니. 거꾸로 매달린 캐릭터의 새싹이 로고의 ㅅ에 이어진다.
 * 로컬 이미지로 표시하며 API를 호출하지 않는다.
 */
import BaseBadge from '@/components/base/BaseBadge.vue'
import AgentAvatar from '@/components/composite/AgentAvatar.vue'
import vegetables from '@/assets/login-harvest-background.png'
</script>

<template>
  <h1 class="login__logo">
    <span class="sr-only">채소니</span>
    <AgentAvatar animated hanging class="login__hanging" />
  </h1>
  <div class="login__intro">
    <BaseBadge tone="highlight" shape="pill" dot class="login__tag">건강·식단 맞춤형 AI 장보기</BaseBadge>
    <p class="login__copy">너에게 맞는 건강한 식단이 궁금하니?<br />이 <em>채소니</em>? 저 <em>채소니</em>?</p>
  </div>
  <div class="login__produce" aria-hidden="true">
    <img :src="vegetables" class="login__vegetables" alt="" />
  </div>
  <div class="login__space" aria-hidden="true" />
</template>

<style scoped>
.login__logo {
  position: relative;
  z-index: 1;
  width: 100%;
  margin: 0;
  line-height: var(--leading-tight);
}

.login__logo .login__hanging {
  width: 100%;
}

.login__intro {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5) var(--space-6) 0;
  text-align: center;
}

.login__tag {
  --badge-dot: var(--color-brand);

  align-self: center;
}

.login__copy {
  font-size: var(--text-heading);
  font-weight: var(--weight-bold);
  color: var(--color-text-primary);
  line-height: var(--leading-normal);
  word-break: keep-all;
}

.login__copy em {
  font-style: normal;
  color: var(--color-text-brand-strong);
}

.login__space {
  flex: 1 1 auto;
  min-height: var(--space-20);
}

.login__produce {
  position: absolute;
  inset: 35% 0 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  mask-image: linear-gradient(to bottom, transparent, var(--color-character-line) 16%);
}

.login__vegetables {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center bottom;
}
</style>
