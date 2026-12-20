<script setup lang="ts">
/**
 * 알레르기 고르기 칩 묶음 (AI 장보기 "알레르기 바꾸기" 시트). v-model 은 고른 알레르기 id 전부.
 * 데이터: GET /api/allergens (23종). 문장에서 찾은 알레르기(초안 만들기 응답의 suggestedAllergenIds)는
 * 점선 테두리 + "문장에서 찾음"으로 보여 준다 — 적용은 사용자가 [적용하기]를 눌러야 된다 (SET_ALLERGIES).
 */
import type { AllergenResponse } from '@/types/domain'
import BaseChip from '@/components/base/BaseChip.vue'

withDefaults(
  defineProps<{
    /** 고를 수 있는 알레르기 (id 순) */
    allergens: AllergenResponse[]
    /** 문장에서 찾은 알레르기 id */
    suggestedIds?: number[]
  }>(),
  { suggestedIds: () => [] },
)

/** 고른 알레르기 id */
const model = defineModel<number[]>({ default: () => [] })

const toggle = (id: number) => {
  model.value = model.value.includes(id) ? model.value.filter((v) => v !== id) : [...model.value, id]
}
</script>

<template>
  <div class="allergen-picker" role="group" aria-label="알레르기">
    <BaseChip
      v-for="a in allergens"
      :key="a.id"
      tone="outline"
      :selected="model.includes(a.id)"
      :suggested="suggestedIds.includes(a.id)"
      @click="toggle(a.id)"
    >
      {{ model.includes(a.id) ? '✓ ' : '' }}{{ a.name }}{{ suggestedIds.includes(a.id) ? ' · 문장에서 찾음' : '' }}
    </BaseChip>
  </div>
</template>

<style scoped>
.allergen-picker {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
</style>
