<script setup lang="ts">
/**
 * 채소니 원본과 눈·새싹 좌표를 함께 관리한다. API 요청 없이 음성 인식 상태에 반응한다.
 */
import mascot from '@/assets/chaesoni-agent.png'

defineProps<{
  /** 음성 입력 중 눈과 새싹 움직임 사용 */
  listening?: boolean
  /** 음성을 인식했을 때 웃는 눈 */
  hearing?: boolean
}>()
</script>

<template>
  <img v-if="!listening" width="148" :src="mascot" alt="" />
  <div v-else class="listening__char" :class="{ 'listening__char--hearing': hearing }" aria-hidden="true">
    <img class="listening__part listening__part--body" :src="mascot" alt="" />
    <img class="listening__part listening__part--leaf" :src="mascot" alt="" />
    <span class="listening__lid listening__lid--left" />
    <span class="listening__lid listening__lid--right" />
  </div>
</template>

<style scoped>
.listening__char {
  position: relative;
  width: min(248px, 76vw);
  aspect-ratio: 1;
}

.listening__part {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

.listening__part--body {
  clip-path: inset(24% 0 0 0);
}

/* 이음선(위에서 25%)을 축으로 늘이고 기울여서 몸통과 어긋나지 않는다 */
.listening__part--leaf {
  clip-path: inset(0 0 75% 0);
  transform-origin: 50% 25%;
  animation: listening-leaf 2.4s ease-in-out infinite;
}

.listening__char--hearing .listening__part--leaf {
  animation: listening-perk 0.45s ease-in-out 2;
}

.listening__lid {
  position: absolute;
  width: 10%;
  height: 13%;
  border-radius: var(--radius-round);
  transform: translate(-50%, -50%) rotate(6deg);
  display: flex;
  align-items: center;
  justify-content: center;
  mask-image: radial-gradient(ellipse closest-side, var(--color-character-line) 80%, transparent);
  opacity: 0;
  animation: listening-blink 3.6s linear infinite;
}

.listening__lid--left {
  left: 34.1%;
  top: 45.8%;
  background: var(--lid-left);
}

.listening__lid--right {
  left: 56.5%;
  top: 48%;
  background: var(--lid-right);
}

/* 감은 눈: 가로선 */
.listening__lid::after {
  content: '';
  width: 67%;
  height: 3px;
  border-radius: var(--radius-full);
  background: var(--color-character-line);
}

/* 알아들었을 때: 웃는 눈(∩) */
.listening__char--hearing .listening__lid {
  opacity: 1;
  animation: none;
}

.listening__char--hearing .listening__lid::after {
  height: 10px;
  border: 3px solid var(--color-character-line);
  border-bottom: 0;
  border-radius: var(--radius-eye);
  background: none;
}

@keyframes listening-blink {
  0%, 44%, 50%, 86%, 90%, 100% { opacity: 0; }
  45%, 49%, 87%, 89% { opacity: 1; }
}

@keyframes listening-leaf {
  0%, 100% { transform: skewX(-2deg); }
  50% { transform: skewX(2deg); }
}

@keyframes listening-perk {
  0%, 100% { transform: scaleY(1) skewX(0deg); }
  30% { transform: scaleY(1.16) skewX(-5deg); }
  70% { transform: scaleY(1.1) skewX(5deg); }
}

@media (prefers-reduced-motion: reduce) {
  .listening__char .listening__part--leaf,
  .listening__lid {
    animation: none;
  }
}
</style>
