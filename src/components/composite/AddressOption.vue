<script setup lang="ts">
/**
 * 배송지 선택 라디오 카드. 같은 name을 가진 여러 개를 fieldset 안에 두고 v-model로 선택 id를 묶는다.
 * 카드 전체가 <label>이라 어디를 눌러도 선택된다.
 */
import { useId } from 'vue'
import type { Address } from '@/types/domain'
import BaseBadge from '@/components/base/BaseBadge.vue'

defineProps<{
  address: Address
  /** 라디오 그룹 이름 */
  name: string
}>()

/** 선택된 배송지 id */
const model = defineModel<number>()
const id = useId()
</script>

<template>
  <label :for="id" class="address-option" :class="{ 'address-option--selected': model === address.id }">
    <input :id="id" v-model="model" type="radio" :name="name" :value="address.id" class="address-option__radio" />
    <span class="address-option__body">
      <span class="address-option__title">
        <strong>{{ address.label }}</strong>
        <BaseBadge v-if="address.isDefault">기본</BaseBadge>
      </span>
      <span class="address-option__line">{{ address.line }}</span>
    </span>
  </label>
</template>

<style scoped>
.address-option {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3-5) var(--space-4);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
  cursor: pointer;
}

.address-option--selected {
  border-color: var(--color-brand);
}

.address-option__radio {
  width: 22px;
  height: 22px;
  margin: var(--space-half) 0 0;
  accent-color: var(--color-brand);
}

.address-option__body {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.address-option__title {
  display: flex;
  align-items: center;
  gap: var(--space-1-5);
  font-size: var(--text-lg);
}

.address-option__line {
  font-size: var(--text-sm);
}

</style>
