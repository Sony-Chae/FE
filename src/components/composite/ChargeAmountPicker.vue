<script setup lang="ts">
/**
 * 직접 충전 금액 고르기: 빠른 선택 칩(1만/3만/5만원) + 직접 입력.
 * v-model로 금액(원)을 주고받는다. 직접 입력은 1,000원 단위로 내림하고 min~max로 자른다.
 *
 * 금액 검증의 최종 책임은 서버다 (충전 요청 때 최소·최대·단위를 다시 확인한다).
 * 여기서는 잘못된 금액으로 토스 결제창까지 가는 것만 막는다.
 */
import { computed, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 빠른 선택 금액들 */
    options?: number[]
    /** 최소 충전 금액 */
    min?: number
    /** 최대 충전 금액 [미정] */
    max?: number
    /** 입력 단위 */
    step?: number
  }>(),
  { options: () => [10000, 30000, 50000], min: 1000, max: 2_000_000, step: 1000 },
)

/** 충전할 금액(원) */
const model = defineModel<number>({ required: true })
const custom = ref(false)

const label = (n: number) => (n % 10000 === 0 ? `${n / 10000}만원` : `${n.toLocaleString('ko-KR')}원`)
const pick = (n: number) => {
  custom.value = false
  model.value = n
}
const onInput = (e: Event) => {
  const raw = Number((e.target as HTMLInputElement).value.replace(/[^0-9]/g, '')) || 0
  const floored = Math.floor(raw / props.step) * props.step
  model.value = Math.min(props.max, floored)
}
const invalid = computed(() => model.value < props.min)
</script>

<template>
  <div class="charge-picker">
    <div class="charge-picker__chips" role="radiogroup" aria-label="충전할 금액">
      <button
        v-for="n in options"
        :key="n"
        type="button"
        role="radio"
        class="charge-picker__chip"
        :class="{ 'charge-picker__chip--on': !custom && model === n }"
        :aria-checked="!custom && model === n"
        @click="pick(n)"
      >
        {{ label(n) }}
      </button>
      <button
        type="button"
        role="radio"
        class="charge-picker__chip"
        :class="{ 'charge-picker__chip--on': custom }"
        :aria-checked="custom"
        @click="custom = true"
      >
        직접 입력
      </button>
    </div>
    <label v-if="custom" class="charge-picker__input-wrap">
      <span class="sr-only">충전 금액 직접 입력</span>
      <input
        class="charge-picker__input tabular"
        inputmode="numeric"
        :value="model ? model.toLocaleString('ko-KR') : ''"
        placeholder="금액 입력"
        @input="onInput"
      />
      <span class="charge-picker__unit">원</span>
    </label>
    <p class="charge-picker__hint" :class="{ 'charge-picker__hint--error': invalid }">
      {{ step.toLocaleString('ko-KR') }}원 단위 · 최소 {{ min.toLocaleString('ko-KR') }}원
    </p>
  </div>
</template>

<style scoped>
.charge-picker {
  display: flex;
  flex-direction: column;
  gap: var(--space-2-5);
}

.charge-picker__chips {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
}

.charge-picker__chip {
  height: var(--size-btn-md);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
  font-weight: var(--weight-heavy);
  cursor: pointer;
}

.charge-picker__chip--on {
  border-color: var(--color-brand);
  background: var(--color-bg-brand-soft);
  color: var(--color-text-brand-strong);
}

.charge-picker__input-wrap {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  height: var(--size-btn-lg);
  padding: 0 var(--space-4);
  border: 2px solid var(--color-brand);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
}

.charge-picker__input {
  flex: 1 1 auto;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  font-size: var(--text-xl);
  font-weight: var(--weight-black);
  text-align: right;
}

.charge-picker__unit {
  font-weight: var(--weight-bold);
}

.charge-picker__hint {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.charge-picker__hint--error {
  color: var(--color-text-danger);
}
</style>
