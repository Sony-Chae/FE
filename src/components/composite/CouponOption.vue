<script setup lang="ts">
/**
 * 쿠폰 선택 시트의 한 줄 (라디오). 같은 name으로 여러 개를 묶고 v-model로 선택한 userCouponId를 받는다.
 * - 사용 가능: 금액(파랑/초록) + 이름 + 조건·기한. 선택되면 초록 테두리 + 연두 배경
 * - 사용 불가(disabledReason): 회색 + 빨간 사유, 선택 불가 (사유는 서버가 계산한 문구 그대로)
 * - "쿠폰 사용 안 함": couponId=null, 금액 없이 label만
 *
 * 선택 후 "이 쿠폰 적용하기"에서 PUT /api/orders/{orderId}/coupon {userCouponId | null}을 부르고,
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
  }>(),
  { tone: 'info' },
)

/** 선택된 쿠폰 ID (null = 사용 안 함) */
const model = defineModel<number | null>()
const id = useId()
const disabled = computed(() => !!props.disabledReason)
const checked = computed(() => !disabled.value && model.value === props.couponId)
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
      type="radio"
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
  padding: var(--space-3) 14px;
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
  gap: 2px;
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
