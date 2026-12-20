<script setup lang="ts">
/**
 * 화면 전체를 반투명하게 덮고 진행 단계를 보여 주는 로딩 (AI 장보기 첫 장바구니 만들기).
 * 기다리는 동안 다른 버튼을 누르지 못하게 막고, 지금 어디까지 됐는지를 ProcessSteps 로 보여 준다.
 * 오래 걸리는 경우(처음 보는 메뉴)는 leavable 로 [나가도 괜찮아요]를 보여 주고, 끝나면 알림으로 알린다.
 * 단계는 부르는 쪽이 정한다 (서버가 단계를 알려 주지 않으면 기다린 시간으로 넘긴다).
 */
import BaseButton from '@/components/base/BaseButton.vue'
import BaseIcon from '@/components/base/BaseIcon.vue'
import ProcessSteps, { type ProcessStep } from './ProcessSteps.vue'

withDefaults(
  defineProps<{
    /** 위에 보여 줄 말 ("채소니가 열심히 부대찌개 재료를 찾고 있어요…") */
    message: string
    /** 진행 단계 */
    steps: ProcessStep[]
    /** [나가도 괜찮아요]를 보여 줄지 (끝나면 알림이 오는 경우) */
    leavable?: boolean
  }>(),
  { leavable: false },
)

defineEmits<{
  /** [나가도 괜찮아요] 눌림 */
  leave: []
}>()
</script>

<template>
  <div class="progress-overlay" role="alertdialog" aria-modal="true" aria-live="polite" :aria-label="message">
    <div class="progress-overlay__card">
      <span class="progress-overlay__icon"><BaseIcon name="sparkle" :size="28" /></span>
      <p class="progress-overlay__message">{{ message }}</p>
      <ProcessSteps :steps="steps" />
      <BaseButton v-if="leavable" variant="ghost" size="md" block @click="$emit('leave')">나가도 괜찮아요</BaseButton>
    </div>
  </div>
</template>

<style scoped>
.progress-overlay {
  position: fixed;
  inset: 0;
  z-index: var(--z-overlay);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-5);
  background: var(--color-bg-overlay);
}

.progress-overlay__card {
  width: 100%;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-5) var(--space-4) var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
}

.progress-overlay__icon {
  color: var(--color-brand);
}

.progress-overlay__message {
  margin: 0;
  font-weight: var(--weight-bold);
  text-align: center;
  line-height: 1.5;
}

.progress-overlay__card :deep(.process-steps) {
  align-self: stretch;
}
</style>
