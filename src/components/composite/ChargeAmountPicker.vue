<script setup lang="ts">
/**
 * 직접 충전 금액 고르기: 위에 빠른 선택 칩 3개(1만/3만/5만원), 아래에 늘 보이는 금액 입력창.
 * 칩을 누르면 입력창에 그 금액이 들어가고, 입력창 금액이 칩과 같으면 그 칩이 켜진다.
 * v-model로 금액(원)을 주고받는다. 충전은 step 단위(기본 만원)다 — 치는 동안은 그대로 두고 max로만 자르며,
 * 입력창을 벗어나면 step 단위로 내린다. 단위가 안 맞는 동안은 아래 안내가 빨갛게 바뀐다 (버튼을 막는 건 화면 몫).
 *
 * 금액 검증의 최종 책임은 서버다 (충전 요청 때 최소 10,000원·10,000원 단위를 다시 확인한다).
 * 여기서는 잘못된 금액으로 토스 결제창까지 가는 것만 막는다.
 */
import { computed } from 'vue'
import { CHARGE_UNIT } from '@/utils/charge'

const props = withDefaults(
  defineProps<{
    /** 빠른 선택 금액들 */
    options?: number[]
    /** 최소 충전 금액 */
    min?: number
    /** 최대 충전 금액 [미정] */
    max?: number
    /** 입력 단위. 기본 만원 (서버도 만원 단위만 받는다) */
    step?: number
  }>(),
  { options: () => [10000, 30000, 50000], min: CHARGE_UNIT, max: 2_000_000, step: CHARGE_UNIT },
)

/** 충전할 금액(원) */
const model = defineModel<number>({ required: true })

const label = (n: number) => (n % 10000 === 0 ? `${n / 10000}만원` : `${n.toLocaleString('ko-KR')}원`)
const pick = (n: number) => {
  model.value = n
}
const onInput = (e: Event) => {
  const raw = Number((e.target as HTMLInputElement).value.replace(/[^0-9]/g, '')) || 0
  model.value = Math.min(props.max, raw)
}
/** 입력을 마치면 단위에 맞춰 내린다 (25,500 → 20,000). 치는 중에 내리면 첫 글자부터 0이 된다 */
const onBlur = () => {
  model.value = Math.floor(model.value / props.step) * props.step
}
const invalid = computed(() => model.value < props.min || model.value % props.step !== 0)
</script>

<template>
  <div class="charge-picker">
    <div class="charge-picker__chips" role="radiogroup" aria-label="자주 쓰는 충전 금액">
      <button
        v-for="n in options"
        :key="n"
        type="button"
        role="radio"
        class="charge-picker__chip"
        :class="{ 'charge-picker__chip--on': model === n }"
        :aria-checked="model === n"
        @click="pick(n)"
      >
        {{ label(n) }}
      </button>
    </div>
    <label class="charge-picker__input-wrap">
      <span class="sr-only">충전 금액 직접 입력</span>
      <input
        class="charge-picker__input tabular"
        inputmode="numeric"
        :value="model ? model.toLocaleString('ko-KR') : ''"
        placeholder="직접 입력"
        @input="onInput"
        @blur="onBlur"
      />
      <span class="charge-picker__unit">원</span>
    </label>
    <p class="charge-picker__hint" :class="{ 'charge-picker__hint--error': invalid }">
      <template v-if="step > 1">{{ step.toLocaleString('ko-KR') }}원 단위 · </template>최소 {{ min.toLocaleString('ko-KR') }}원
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
  grid-template-columns: repeat(3, minmax(0, 1fr));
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
  border: 2px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
}

.charge-picker__input-wrap:focus-within {
  border-color: var(--color-brand);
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
