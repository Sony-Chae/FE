<script setup lang="ts">
/**
 * 주문 진행 단계 (재고 예약 → 결제 완료 → 배송 준비 → 도착).
 * 완료된 단계 수로 연결선 진행률을 자동 계산한다. 주문 상태 이력을 steps로 변환해 넘긴다.
 */
import { computed } from 'vue'
import type { OrderStep } from '@/types/domain'

const props = defineProps<{ steps: OrderStep[] }>()

const progress = computed(() => {
  const done = props.steps.filter((s) => s.done).length
  return props.steps.length > 1 ? Math.max(0, done - 1) / (props.steps.length - 1) : 0
})
</script>

<template>
  <div class="order-stepper">
    <div class="order-stepper__track" aria-hidden="true">
      <div class="order-stepper__fill" :style="{ width: `${progress * 100}%` }" />
    </div>
    <ol aria-label="주문 진행 상태" class="order-stepper__list">
      <li
        v-for="(step, i) in steps"
        :key="step.label"
        class="order-stepper__step"
        :class="{ 'order-stepper__step--done': step.done }"
        :aria-current="step.done && !steps[i + 1]?.done ? 'step' : undefined"
      >
        <span class="order-stepper__num">{{ i + 1 }}</span>
        <span class="order-stepper__label">{{ step.label }}</span>
        <span class="order-stepper__time">{{ step.time }}</span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.order-stepper {
  position: relative;
}

.order-stepper__track {
  position: absolute;
  left: 12%;
  right: 12%;
  top: 14px;
  height: 3px;
  background: var(--color-border);
}

.order-stepper__fill {
  height: 100%;
  background: var(--color-brand);
}

.order-stepper__list {
  position: relative;
  display: flex;
  margin: 0;
  padding: 0;
  list-style: none;
}

.order-stepper__step {
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1-5);
  text-align: center;
}

.order-stepper__num {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--color-border-dashed);
  border-radius: var(--radius-round);
  background: var(--color-bg-surface);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: var(--weight-black);
}

.order-stepper__label {
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  color: var(--color-text-muted);
}

.order-stepper__time {
  font-size: var(--text-caption);
  color: var(--color-text-muted);
}

.order-stepper__step--done .order-stepper__num {
  border-color: var(--color-brand);
  background: var(--color-brand);
  color: var(--color-text-on-brand);
}

.order-stepper__step--done .order-stepper__label {
  font-weight: var(--weight-heavy);
  color: var(--color-text-primary);
}
</style>
