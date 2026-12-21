<script setup lang="ts">
/**
 * 말로 입력하는 동안 화면을 흐리게 덮고 화면 맨 아래에 채소니만 크게 붙여 (몸통 밑선이 바닥에 닿고 손끝은 잘린다) 듣고 있는 모습을 보여 준다 (AI 장보기 마이크). 판(카드)은 없다.
 * 캐릭터 몸은 가만히 있고 눈을 깜빡인다. 말을 알아들을 때마다 눈이 웃고 잎이 쫑긋한다. 뒤에서는 원이 퍼지고 잎 옆에 소리 물결이 뜬다. 알아들은 문장을 캐릭터 위에 계속 보여 준다.
 * 화면 아무 곳이나 누르면 stop 을 알린다 → 화면이 듣기를 멈춘다. 데이터·API 는 없다 (브라우저 음성 인식).
 */
import { onBeforeUnmount, ref, watch } from 'vue'

const props = defineProps<{
  /** 캐릭터 그림 주소 (배경이 투명한 chaesoni-cutout.png. 눈·잎 위치를 이 그림에 맞춰 두었다) */
  avatar: string
  /** 지금까지 알아들은 문장. 비어 있으면 그 자리를 비워 둔다 (예시 문장을 넣지 않는다) */
  text?: string
}>()

defineEmits<{
  /** 화면을 눌러 듣기를 끝냄 */
  stop: []
}>()

/** 방금 말을 알아들었다: 잠깐 웃는 눈 + 잎 쫑긋 */
const hearing = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

watch(
  () => props.text,
  (now) => {
    if (!now) return
    hearing.value = true
    clearTimeout(timer)
    timer = setTimeout(() => (hearing.value = false), 900)
  },
)

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="listening" role="dialog" aria-modal="true" aria-label="채소니가 듣고 있어요">
    <button type="button" class="listening__backdrop" aria-label="듣기 멈추기" @click="$emit('stop')" />
    <div class="listening__panel">
      <p class="listening__title">
        채소니가 듣고 있어요
        <span class="listening__dots" aria-hidden="true"><i /><i /><i /></span>
      </p>
      <p class="listening__text" aria-live="polite">{{ text }}</p>
      <p class="listening__hint">다 말했으면 화면을 눌러 주세요</p>
      <div class="listening__stage" :class="{ 'listening__stage--hearing': hearing }" aria-hidden="true">
        <span class="listening__ring" />
        <span class="listening__ring listening__ring--late" />
        <span class="listening__wave listening__wave--left"><i /><i /></span>
        <span class="listening__wave listening__wave--right"><i /><i /></span>
        <div class="listening__char">
          <img class="listening__part listening__part--body" :src="avatar" alt="" />
          <img class="listening__part listening__part--leaf" :src="avatar" alt="" />
          <span class="listening__lid listening__lid--left" />
          <span class="listening__lid listening__lid--right" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.listening {
  position: fixed;
  inset: 0;
  overflow: hidden;
  z-index: var(--z-overlay);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
}

.listening__backdrop {
  position: absolute;
  inset: 0;
  border: 0;
  background: var(--color-bg-overlay);
  backdrop-filter: blur(6px);
  cursor: pointer;
  animation: listening-fade var(--duration-base) var(--ease-out);
}

/* 판 없이 흐린 배경 위에 바로 놓는다. 누르면 뒤의 배경 버튼이 받는다 */
.listening__panel {
  position: relative;
  width: 100%;
  max-width: var(--app-max-width);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding: 0 var(--space-5);
  color: var(--color-text-on-inverse);
  pointer-events: none;
  animation: listening-rise 320ms var(--ease-out);
}

.listening__stage {
  position: relative;
  width: 320px;
  height: 250px;
  margin-top: var(--space-4);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.listening__ring {
  position: absolute;
  left: 10px;
  bottom: -150px;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  border: 3px solid var(--color-text-on-inverse);
  opacity: 0;
  animation: listening-ring 1.8s ease-out infinite;
}

.listening__ring--late {
  animation-delay: 0.9s;
}

/* 잎 옆의 소리 물결: 바깥쪽으로 차례로 켜진다 */
.listening__wave {
  position: absolute;
  top: 14px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.listening__wave--left {
  left: 22px;
  flex-direction: row-reverse;
}

.listening__wave--right {
  right: 22px;
}

.listening__wave i {
  width: 12px;
  height: 30px;
  border: 3px solid var(--color-text-on-inverse);
  border-left-color: transparent;
  border-top-color: transparent;
  border-bottom-color: transparent;
  border-radius: 50%;
  opacity: 0;
  animation: listening-wave 1.4s ease-in-out infinite;
}

.listening__wave i:nth-child(2) {
  height: 46px;
  animation-delay: 0.2s;
}

.listening__wave--left i {
  transform: scaleX(-1);
}

/* 캐릭터: 같은 그림을 잎(위 30%)과 몸통으로 나눠 겹친다. 눈꺼풀 위치는 그림(480×399) 기준 % */
.listening__char {
  position: relative;
  width: 300px;
  aspect-ratio: 480 / 399;

  /* 몸통 밑선을 화면 바닥에 맞춘다: 그 아래로 나온 손끝은 잘린다 */
  margin-bottom: -20px;
}

.listening__part {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

.listening__part--body {
  clip-path: inset(29.5% 0 0 0);
}

/* 이음선(위에서 30%)을 축으로 늘이고 기울여서 몸통과 어긋나지 않는다 */
.listening__part--leaf {
  clip-path: inset(0 0 70% 0);
  transform-origin: 50% 30%;
  animation: listening-leaf 2.4s ease-in-out infinite;
}

.listening__stage--hearing .listening__part--leaf {
  animation: listening-perk 0.45s ease-in-out 2;
}

.listening__lid {
  position: absolute;
  top: 46%;
  width: 8.4%;
  height: 14.5%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-character-body);
  opacity: 0;
  animation: listening-blink 3.6s linear infinite;
}

.listening__lid--left { left: 33%; }
.listening__lid--right { left: 58.2%; }

/* 감은 눈: 가로선 */
.listening__lid::after {
  content: '';
  width: 100%;
  height: 4px;
  border-radius: var(--radius-full);
  background: var(--color-character-line);
}

/* 알아들었을 때: 웃는 눈(∩) */
.listening__stage--hearing .listening__lid {
  opacity: 1;
  animation: none;
}

.listening__stage--hearing .listening__lid::after {
  height: 13px;
  border: 4px solid var(--color-character-line);
  border-bottom: 0;
  border-radius: 50% 50% 0 0 / 100% 100% 0 0;
  background: none;
}

.listening__title {
  margin: 0;
  display: flex;
  align-items: baseline;
  gap: var(--space-1);
  font-size: var(--text-lg);
  font-weight: var(--weight-heavy);
}

.listening__dots {
  display: inline-flex;
  gap: 3px;
}

.listening__dots i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--color-text-on-inverse);
  animation: listening-dot 1.2s ease-in-out infinite;
}

.listening__dots i:nth-child(2) { animation-delay: 0.15s; }
.listening__dots i:nth-child(3) { animation-delay: 0.3s; }

.listening__text {
  margin: 0 0 var(--space-2);
  min-height: 3em;
  font-size: var(--text-md);
  line-height: 1.5;
  text-align: center;
  word-break: keep-all;
}

.listening__hint {
  margin: 0;
  font-size: var(--text-xs);
  opacity: 0.7;
}

@keyframes listening-fade {
  from { opacity: 0; }
}

@keyframes listening-rise {
  from { transform: translateY(40px); opacity: 0; }
}

@keyframes listening-ring {
  0% { transform: scale(0.7); opacity: 0.7; }
  100% { transform: scale(1.5); opacity: 0; }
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

@keyframes listening-wave {
  0%, 100% { opacity: 0; }
  40%, 60% { opacity: 0.85; }
}

@keyframes listening-dot {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
  30% { transform: translateY(-4px); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .listening__backdrop,
  .listening__panel,
  .listening__ring,
  .listening__wave i,
  .listening__part--leaf,
  .listening__lid,
  .listening__dots i {
    animation: none;
  }

  .listening__ring {
    opacity: 0.5;
  }
}
</style>
