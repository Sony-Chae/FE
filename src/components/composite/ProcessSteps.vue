<script setup lang="ts">
/**
 * 세로 진행 단계 목록: ① 토스 결제 인증 완료 → ② 충전 승인·잔액 적립 진행 중 → ③ 주문 결제.
 * 서버가 여러 단계를 처리하는 동안 "지금 어디까지 됐는지"를 보여 준다 (충전 승인 처리 중 화면).
 * 진행 중인 단계는 번호 둘레가 돌아서 기다리는 동안 멈춰 보이지 않는다 (움직임 줄이기 설정이면 멈춘다).
 * 주문 상세의 가로 배송 단계는 OrderStepper를 쓴다.
 */
export interface ProcessStep {
  label: string
  /** done=완료(초록 체크), active=진행 중(초록 테두리가 돈다), pending=대기(회색) */
  state: 'done' | 'active' | 'pending'
}

defineProps<{
  steps: ProcessStep[]
}>()

const STATE_LABEL = { done: '완료', active: '진행 중', pending: '' } as const
</script>

<template>
  <ol class="process-steps">
    <li v-for="(s, i) in steps" :key="s.label" class="process-steps__item" :class="`process-steps__item--${s.state}`">
      <span class="process-steps__num" aria-hidden="true">{{ s.state === 'done' ? '✓' : i + 1 }}</span>
      <span class="process-steps__label">{{ s.label }}</span>
      <span class="process-steps__state" :aria-label="STATE_LABEL[s.state] || '대기'">{{ STATE_LABEL[s.state] }}</span>
    </li>
  </ol>
</template>

<style scoped>
.process-steps {
  margin: 0;
  padding: var(--space-2) var(--space-4);
  list-style: none;
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
}

.process-steps__item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) 0;
}

.process-steps__item + .process-steps__item {
  border-top: 1px solid var(--color-border);
}

.process-steps__num {
  position: relative;
  flex: 0 0 auto;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--color-border-dashed);
  border-radius: var(--radius-round);
  font-size: var(--text-sm);
  font-weight: var(--weight-black);
  color: var(--color-text-muted);
}

.process-steps__item--done .process-steps__num {
  border-color: var(--color-brand);
  background: var(--color-brand);
  color: var(--color-text-on-brand);
}

.process-steps__item--active .process-steps__num {
  border-color: var(--color-border);
  color: var(--color-text-brand);
}

.process-steps__item--active .process-steps__num::after {
  content: '';
  position: absolute;
  inset: -2px;
  border: 2px solid transparent;
  border-top-color: var(--color-brand);
  border-radius: var(--radius-round);
  animation: process-steps-spin 0.9s linear infinite;
}

@keyframes process-steps-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .process-steps__item--active .process-steps__num::after {
    animation: none;
    border-color: var(--color-brand);
  }
}

.process-steps__label {
  flex: 1 1 auto;
  font-weight: var(--weight-bold);
}

.process-steps__item--pending .process-steps__label {
  color: var(--color-text-muted);
}

.process-steps__state {
  font-size: var(--text-xs);
  font-weight: var(--weight-heavy);
  color: var(--color-text-brand);
}
</style>
