<script setup lang="ts">
/**
 * 주문서 결제 수단 한 줄 (라디오 카드). 같은 name으로 묶고 v-model로 PayMethod를 받는다.
 * - WALLET: 충전해 둔 잔액으로 결제. 모자라면 만원 단위로 토스 충전하고 바로 결제 (남는 돈은 잔액에)
 * - TOSS: 토스 바로 결제(카드·토스페이). 잔액은 건드리지 않는다
 *
 * 선택된 카드만 기본 슬롯을 펼친다. 잔액 결제의 계산(WalletPanel)을 여기에 넣는다.
 * 금액 계산은 하지 않는다. 결제 금액·잔액은 주문서·잔액 API 응답을 그대로 넘긴다.
 */
import { computed, useId } from 'vue'
import type { PayMethod } from '@/types/domain'

const props = defineProps<{
  /** 이 카드의 결제 수단 */
  method: PayMethod
  /** 라디오 그룹 이름 */
  name: string
  /** 제목 (예: "잔액 결제") */
  label: string
  /** 보조 설명 (예: "잔액 12,000원 · 만원 단위로 충전하고 남은 돈은 잔액에") */
  detail?: string
}>()

/** 선택된 결제 수단 */
const model = defineModel<PayMethod>()
const id = useId()
const checked = computed(() => model.value === props.method)

defineSlots<{
  /** 선택됐을 때만 아래에 펼쳐지는 내용 (예: WalletPanel) */
  default?: () => unknown
}>()
</script>

<template>
  <div class="pay-method" :class="{ 'pay-method--checked': checked }">
    <label :for="id" class="pay-method__head">
      <input :id="id" v-model="model" type="radio" class="pay-method__radio" :name="name" :value="method" />
      <span class="pay-method__text">
        <strong class="pay-method__label">{{ label }}</strong>
        <span v-if="detail" class="pay-method__detail">{{ detail }}</span>
      </span>
    </label>
    <div v-if="checked && $slots.default" class="pay-method__body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.pay-method {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
}

.pay-method--checked {
  border: 2px solid var(--color-brand);
  background: var(--color-bg-brand-soft);
}

.pay-method__head {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: var(--size-touch);
  padding: var(--space-3) var(--space-3);
  cursor: pointer;
}

.pay-method__radio {
  flex: 0 0 auto;
  width: 20px;
  height: 20px;
  margin: 0;
  accent-color: var(--color-brand);
}

.pay-method__text {
  display: flex;
  flex-direction: column;
  gap: var(--space-half);
}

.pay-method__label {
  font-weight: var(--weight-heavy);
}

.pay-method__detail {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.pay-method__body {
  padding: 0 var(--space-3) var(--space-3);
}
</style>
