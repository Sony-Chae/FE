<script setup lang="ts">
/**
 * 수량 − / + 조절. v-model로 숫자를 주고받는다. (장바구니 항목, 상품 상세 수량)
 * min/max에 닿으면 해당 버튼이 비활성된다.
 * 장바구니에서는 바뀐 "최종 수량"을 그대로 PATCH /api/cart/items/{id} {quantity}로 보낸다.
 * 증감값이 아니라 최종값을 보내야 연타해도 마지막 값으로 맞춰진다(멱등).
 */
import { computed } from 'vue'
import BaseIcon from './BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    /** 최소 수량. 0으로 줄이려면 삭제 버튼을 따로 둔다 */
    min?: number
    /** 최대 수량 (1회 최대 구매 수량 또는 남은 재고) */
    max?: number
    /** 스크린리더용 이름 (예: "유기농 방울토마토 수량") */
    label?: string
    /** 전체 비활성 (품절) */
    disabled?: boolean
  }>(),
  { min: 1, max: 99, label: '수량', disabled: false },
)

/** 현재 수량 */
const model = defineModel<number>({ required: true })

const canDec = computed(() => !props.disabled && model.value > props.min)
const canInc = computed(() => !props.disabled && model.value < props.max)
const dec = () => canDec.value && (model.value -= 1)
const inc = () => canInc.value && (model.value += 1)
</script>

<template>
  <div class="stepper" role="group" :aria-label="label" :class="{ 'stepper--disabled': disabled }">
    <button type="button" class="stepper__btn" aria-label="빼기" :disabled="!canDec" @click="dec">
      <BaseIcon name="minus" :size="16" :stroke-width="2.4" />
    </button>
    <span class="stepper__value tabular" aria-live="polite">{{ model }}</span>
    <button type="button" class="stepper__btn" aria-label="더하기" :disabled="!canInc" @click="inc">
      <BaseIcon name="plus" :size="16" :stroke-width="2.4" />
    </button>
  </div>
</template>

<style scoped>
.stepper {
  display: inline-flex;
  align-items: center;
  height: 36px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-bg-surface);
}

.stepper__btn {
  width: 36px;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  color: var(--color-text-secondary);
  cursor: pointer;
}

.stepper__btn:disabled {
  color: var(--color-border-strong);
  cursor: default;
}

.stepper__btn:not(:disabled):active {
  background: var(--color-bg-app);
}

.stepper__value {
  min-width: 28px;
  text-align: center;
  font-weight: var(--weight-heavy);
}

.stepper--disabled {
  opacity: 0.6;
}
</style>
