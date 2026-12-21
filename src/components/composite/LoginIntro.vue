<script setup lang="ts">
/**
 * 로그인 화면의 로고와 브랜드 일러스트. 로컬 이미지로 표시하며 API를 호출하지 않는다.
 */
import BaseBadge from '@/components/base/BaseBadge.vue'
import illustration from '@/assets/login-illustration.svg'

/** 파일이 아직 없어도 빌드가 깨지지 않도록 glob으로 찾는다 */
const logo = Object.values(
  import.meta.glob<string>('@/assets/login-logo.{png,webp,jpg,svg}', { eager: true, query: '?url', import: 'default' }),
)[0]
</script>

<template>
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
</template>

<style scoped>
.login__deco {
  position: absolute;
  border-radius: var(--radius-round);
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
  gap: var(--space-3-5);
  padding: 0 var(--space-7);
}

.login__tag {
  --badge-dot: var(--color-brand);

  align-self: flex-start;
}

.login__logo {
  padding-top: var(--space-18);
  font-family: var(--font-display);
  font-weight: var(--weight-black);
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
  font-size: var(--text-heading);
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
</style>
