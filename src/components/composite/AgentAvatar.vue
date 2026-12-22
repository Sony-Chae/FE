<script setup lang="ts">
/**
 * 채소니 원본과 눈·새싹 좌표를 함께 관리한다. 원본 눈을 분리해 눈 깜빡임과 음성 인식 상태를 표현한다.
 * 로그인은 hanging으로 거꾸로 매달린 캐릭터의 새싹이 로고의 ㅅ에 연결되는 구도를 사용한다. API 호출 없음.
 */
import { computed } from 'vue'
import mascot from '@/assets/chaesoni-agent.png'
import hangingLogo from '@/assets/chaesoni-login-hanging.png'

const props = defineProps<{
  /** 로그인·소개 영역에서 눈 깜빡임과 새싹 움직임 사용 */
  animated?: boolean
  /** 말풍선: 얼굴을 크게 담은 정적인 원형 프로필 */
  profile?: boolean
  /** 소개는 gentle로 살짝 둥둥, 메인 배너는 lively로 더 또렷하게 움직인다 */
  motion?: 'gentle' | 'lively'
  /** 음성 입력 중 눈과 새싹 움직임 사용 */
  listening?: boolean
  /** 음성을 인식했을 때 웃는 눈 (움직임 없이 감은 눈 상태도 확인 가능) */
  hearing?: boolean
  /** 로그인: 거꾸로 매달린 채소니와 새싹 ㅅ이 연결된 로고 */
  hanging?: boolean
}>()
const image = computed(() => props.hanging ? hangingLogo : mascot)
</script>

<template>
  <div v-if="profile" class="agent-profile" role="img" aria-label="채소니">
    <img class="agent-profile__image" :src="mascot" alt="" />
  </div>
  <img v-else-if="!listening && !animated && !hearing && !motion" width="148" :src="image" alt="" />
  <div
    v-else
    class="agent-avatar"
    :class="{ 'agent-avatar--hearing': hearing, 'agent-avatar--listening': listening, 'agent-avatar--hanging': hanging, 'agent-avatar--gentle': motion === 'gentle' && !hanging, 'agent-avatar--lively': motion === 'lively' && !hanging }"
    aria-hidden="true"
  >
    <!-- 몸통에서는 원본 눈 영역을 항상 빼 둔다. 감은 눈 밑에 원래 눈이 남을 수 없다. -->
    <img class="agent-avatar__body" :src="image" alt="" />
    <img v-if="!hanging" class="agent-avatar__leaf" :src="image" alt="" />
    <span class="agent-avatar__lid agent-avatar__lid--left" />
    <span class="agent-avatar__lid agent-avatar__lid--right" />
    <!-- 뜬 눈은 별도 레이어. 눈꺼풀과 같은 프레임에서 반대로 표시한다. -->
    <img class="agent-avatar__eyes" :src="image" alt="" />
  </div>
</template>

<style scoped>
.agent-profile {
  position: relative;
  flex: none;
  width: var(--space-10);
  height: var(--space-10);
  overflow: hidden;
  border: 1px solid var(--color-border-brand-dashed);
  border-radius: var(--radius-full);
  background: var(--color-bg-cream);
}

.agent-profile__image {
  position: absolute;
  width: 180%;
  max-width: none;
  height: auto;
  left: -40%;
  top: -40%;
  display: block;
}

.agent-avatar {
  --float-distance: var(--space-1);
  --float-tilt: 1deg;
  --eye-left-x: 34%;
  --eye-left-y: 45.75%;
  --eye-right-x: 56.35%;
  --eye-right-y: 47.92%;
  --eye-radius-x: 4.4%;
  --eye-radius-y: 6.6%;
  --eye-patch-width: 9%;
  --eye-patch-height: 13.4%;

  position: relative;
  width: 148px;
  aspect-ratio: 1;
}

.agent-avatar--gentle {
  animation: avatar-float 5.6s ease-in-out infinite;
}

.agent-avatar--lively {
  --float-distance: var(--space-2);
  --float-tilt: 2deg;

  animation: avatar-float 4.4s ease-in-out infinite;
}

.agent-avatar--lively .agent-avatar__leaf {
  animation: avatar-leaf-lively 2.6s ease-in-out infinite;
}

.agent-avatar--listening {
  width: min(248px, 76vw);
}

.agent-avatar--hanging {
  --eye-left-x: 43.8%;
  --eye-left-y: 31.9%;
  --eye-right-x: 56.2%;
  --eye-right-y: 31.9%;
  --eye-radius-x: 2.3%;
  --eye-radius-y: 6%;
  --eye-patch-width: 4.8%;
  --eye-patch-height: 12.4%;

  width: 100%;
  aspect-ratio: 2;
}

.agent-avatar__body,
.agent-avatar__leaf,
.agent-avatar__eyes {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

.agent-avatar__body {
  clip-path: inset(24% 0 0);
  mask-image:
    radial-gradient(ellipse var(--eye-radius-x) var(--eye-radius-y) at var(--eye-left-x) var(--eye-left-y), transparent 98%, var(--color-character-line) 100%),
    radial-gradient(ellipse var(--eye-radius-x) var(--eye-radius-y) at var(--eye-right-x) var(--eye-right-y), transparent 98%, var(--color-character-line) 100%);
  mask-composite: intersect;
}

.agent-avatar--hanging .agent-avatar__body {
  clip-path: none;
}

.agent-avatar__leaf {
  clip-path: inset(0 0 75%);
  transform-origin: 50% 25%;
  animation: avatar-leaf 2.4s ease-in-out infinite;
}

.agent-avatar__eyes {
  mask-image:
    radial-gradient(ellipse var(--eye-radius-x) var(--eye-radius-y) at var(--eye-left-x) var(--eye-left-y), var(--color-character-line) 98%, transparent 100%),
    radial-gradient(ellipse var(--eye-radius-x) var(--eye-radius-y) at var(--eye-right-x) var(--eye-right-y), var(--color-character-line) 98%, transparent 100%);
  mask-composite: add;
  opacity: 1;
  animation: avatar-eyes 4.8s steps(1, end) infinite;
}

.agent-avatar__lid {
  position: absolute;
  width: var(--eye-patch-width);
  height: var(--eye-patch-height);
  border-radius: var(--radius-round);
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  animation: avatar-lids 4.8s steps(1, end) infinite;
}

.agent-avatar__lid--left {
  left: var(--eye-left-x);
  top: var(--eye-left-y);
  background: var(--lid-left);
}

.agent-avatar__lid--right {
  left: var(--eye-right-x);
  top: var(--eye-right-y);
  background: var(--lid-right);
}

.agent-avatar--hanging .agent-avatar__lid {
  background: var(--lid-hanging);
}

.agent-avatar__lid::after {
  content: '';
  width: 60%;
  height: var(--space-tight);
  border-radius: var(--radius-full);
  background: var(--color-character-line);
}

.agent-avatar--hearing {
  animation: none;
}

.agent-avatar--hearing .agent-avatar__eyes {
  opacity: 0;
  animation: none;
}

.agent-avatar--hearing .agent-avatar__lid {
  opacity: 1;
  animation: none;
}

.agent-avatar--hearing .agent-avatar__lid::after {
  height: var(--space-2-5);
  border: var(--space-tight) solid var(--color-character-line);
  border-bottom: 0;
  border-radius: var(--radius-eye);
  background: none;
}

@keyframes avatar-eyes {
  0%, 46%, 88%, 100% { opacity: 1; }
  43%, 85% { opacity: 0; }
}

@keyframes avatar-lids {
  0%, 46%, 88%, 100% { opacity: 0; }
  43%, 85% { opacity: 1; }
}

@keyframes avatar-float {
  0%, 100% { transform: translateY(0) rotate(calc(var(--float-tilt) * -1)); }
  50% { transform: translateY(calc(var(--float-distance) * -1)) rotate(var(--float-tilt)); }
}

@keyframes avatar-leaf-lively {
  0%, 100% { transform: skewX(-4deg) rotate(-3deg); }
  50% { transform: skewX(4deg) rotate(3deg) scaleY(1.035); }
}

@keyframes avatar-leaf {
  0%, 100% { transform: skewX(-2deg); }
  50% { transform: skewX(2deg); }
}

@media (prefers-reduced-motion: reduce) {
  .agent-avatar,
  .agent-avatar--gentle,
  .agent-avatar--lively,
  .agent-avatar__leaf,
  .agent-avatar__eyes,
  .agent-avatar__lid,
  .agent-avatar--lively .agent-avatar__leaf {
    animation: none;
  }
}
</style>
