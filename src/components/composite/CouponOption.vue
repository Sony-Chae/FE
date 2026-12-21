<script setup lang="ts">
/**
 * 쿠폰 선택 시트의 한 줄.
 * - 기본(라디오): 같은 name으로 묶고 v-model로 고른 쿠폰 id 하나를 받는다
 * - multiple(체크박스): v-model이 배열이다. **서버가 상품당 한 장씩 여러 장을 허용**하므로
 *   주문서 시트는 이쪽을 쓴다. 겹치는 쿠폰(같은 상품에 두 장)은 서버가 거절하고,
 *   프론트는 그 사유를 그대로 보여 준다 — 할인 규칙을 프론트가 다시 판단하지 않는다
 * - 사용 가능: 금액(파랑/초록) + 이름 + 조건·기한. 선택되면 초록 테두리 + 연두 배경
 * - 사용 불가(disabledReason): 회색 + 빨간 사유, 선택 불가 (사유는 서버가 계산한 문구 그대로)
 * - "쿠폰 사용 안 함": couponId=null, 금액 없이 label만
 *
 * 선택 후 "이 쿠폰 적용하기"에서 주문에 쿠폰을 반영하고,
 * 응답의 amounts로 주문서를 다시 그린다 (프론트는 할인 계산을 하지 않는다).
 */
import { computed, useId } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 쿠폰 ID. "사용 안 함"은 null */
    couponId: number | null
    /** 라디오 그룹 이름 */
    name: string
    /** 쿠폰 이름 (또는 "쿠폰 사용 안 함") */
    label: string
    /** 할인 금액(원). 없으면 금액 줄을 그리지 않음 */
    amount?: number
    /** 조건·기한 (예: "20,000원 이상 · 12월 31일까지") */
    detail?: string
    /** 금액 색 */
    tone?: 'brand' | 'info'
    /** 사용 불가 사유. 주면 비활성 */
    disabledReason?: string
    /** 여러 장 고르기. v-model 이 배열이 된다 */
    multiple?: boolean
  }>(),
  { tone: 'info', multiple: false },
)

/** 한 장이면 쿠폰 ID(null = 사용 안 함), 여러 장이면 고른 ID 배열 */
const model = defineModel<number | null | number[]>()
const id = useId()
const disabled = computed(() => !!props.disabledReason)
const checked = computed(() => {
  if (disabled.value) return false
  return Array.isArray(model.value) ? model.value.includes(props.couponId as number) : model.value === props.couponId
})
const won = (n: number) => `${n.toLocaleString('ko-KR')}원`
</script>

<template>
  <label
    :for="id"
    class="coupon-option"
    :class="{ 'coupon-option--checked': checked, 'coupon-option--disabled': disabled }"
    :aria-disabled="disabled || undefined"
  >
    <input
      :id="id"
      v-model="model"
      :type="multiple ? 'checkbox' : 'radio'"
      class="coupon-option__radio"
      :name="name"
      :value="couponId"
      :disabled="disabled"
    />
    <span class="coupon-option__body">
      <strong v-if="amount !== undefined" class="coupon-option__amount tabular" :class="`coupon-option__amount--${tone}`">{{ won(amount) }}</strong>
      <span class="coupon-option__label">{{ label }}</span>
      <span v-if="disabledReason" class="coupon-option__reason">{{ disabledReason }}</span>
      <span v-else-if="detail" class="coupon-option__detail">{{ detail }}</span>
    </span>
  </label>
</template>

<style scoped>
.coupon-option {
  display: flex;
  gap: var(--space-3);
  align-items: center;
  padding: var(--space-3) var(--space-3-5);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
}

.coupon-option--checked {
  border-color: var(--color-brand);
  background: var(--color-bg-brand-soft);
}

.coupon-option--disabled {
  opacity: 0.6;
  cursor: default;
}

.coupon-option__radio {
  flex: 0 0 auto;
  width: 22px;
  height: 22px;
  margin: 0;
  accent-color: var(--color-brand);
}

.coupon-option__body {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-half);
}

.coupon-option__amount {
  font-size: var(--text-xl);
}

.coupon-option__amount--info { color: var(--color-info); }
.coupon-option__amount--brand { color: var(--color-text-brand); }
.coupon-option--disabled .coupon-option__amount { color: var(--color-text-muted); }

.coupon-option__label {
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
}

.coupon-option__detail {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.coupon-option__reason {
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
  color: var(--color-text-danger);
}
</style>
