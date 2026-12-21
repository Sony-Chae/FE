<script setup lang="ts">
/**
 * 라디오 카드. 같은 name 을 가진 여러 개를 fieldset 안에 두고 v-model 로 고른 값을 묶는다.
 * 카드 전체가 <label> 이라 어디를 눌러도 선택된다. 고르면 초록 테두리 + 연한 초록 바탕.
 * 제목·설명만 있는 선택지("내 정보에도 저장 / 이번 장보기에만")는 title·description 으로,
 * 상품처럼 그림이 있는 선택지는 media·default 슬롯으로 채운다.
 * action 슬롯은 오른쪽 끝, 세로 구분선 너머에 둔다 (예: 상품 상세 ›). 그 안의 링크·버튼을 누르면 선택되지 않고 그 동작만 한다.
 * disabled 면 고를 수 없고 흐리게 보인다 (예: 이미 담긴 완제품).
 */
import { useId } from 'vue'

defineProps<{
  /** 이 카드의 값 */
  value: string | number
  /** 라디오 그룹 이름 */
  name: string
  /** 굵은 제목. default 슬롯을 주면 무시 */
  title?: string
  /** 제목 아래 설명. default 슬롯을 주면 무시 */
  description?: string
  /** 고를 수 없음 (흐리게) */
  disabled?: boolean
}>()

/** 고른 값 */
const model = defineModel<string | number | null>()

defineSlots<{
  /** 왼쪽 그림 (썸네일) */
  media?(): unknown
  /** 본문. 주면 title·description 대신 그린다 */
  default?(): unknown
  /** 오른쪽 끝 동작 (구분선 너머). 눌러도 선택되지 않는다 */
  action?(): unknown
}>()

const id = useId()
</script>

<template>
  <label :for="id" class="option-card" :class="{ 'option-card--selected': model === value, 'option-card--disabled': disabled }">
    <input :id="id" v-model="model" type="radio" :name="name" :value="value" :disabled="disabled" class="option-card__radio" />
    <span v-if="$slots.media" class="option-card__media"><slot name="media" /></span>
    <span class="option-card__body">
      <slot>
        <strong class="option-card__title">{{ title }}</strong>
        <span v-if="description" class="option-card__desc">{{ description }}</span>
      </slot>
    </span>
    <span v-if="$slots.action" class="option-card__action"><slot name="action" /></span>
  </label>
</template>

<style scoped>
.option-card {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: var(--size-touch);
  padding: var(--space-3-5) var(--space-4);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
  cursor: pointer;
}

.option-card--selected {
  border-color: var(--color-brand);
  background: var(--color-bg-brand-soft);
}

.option-card--disabled {
  cursor: default;
}

.option-card--disabled .option-card__media,
.option-card--disabled .option-card__body {
  opacity: 0.5;
}

.option-card__action {
  flex: 0 0 auto;
  align-self: stretch;
  display: flex;
  align-items: center;
  margin-right: calc(var(--space-2) * -1);
  padding-left: var(--space-1);
  border-left: 1px solid var(--color-border);
}

.option-card__radio {
  flex: 0 0 auto;
  width: 22px;
  height: 22px;
  margin: 0;
  accent-color: var(--color-brand);
}

.option-card__media {
  flex: 0 0 auto;
  display: flex;
}

.option-card__body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-half);
}

.option-card__title {
  font-size: var(--text-lg);
  font-weight: var(--weight-heavy);
}

.option-card__desc {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}
</style>
