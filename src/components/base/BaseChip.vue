<script setup lang="ts">
/**
 * 필터 칩. 여러 개 중 하나를 고르는 필터(지갑의 전체/충전/결제·환불)에 쓴다.
 * tone="soft"는 탭 아래 세부 항목처럼 한 단계 낮은 필터에 쓴다.
 * tone="outline"은 흰 카드·시트 위에서 여러 개를 켜고 끄는 칩 (알레르기, 더 담을 재료). 선택하면 연한 초록.
 * 콘텐츠 영역을 바꾸는 전환이면 BaseTabs를 쓴다.
 * readonly는 누를 수 없고 이름만 보이는 칩 (AI 장보기의 담을 상품이 없는 재료). 흐린 글자, 누름 없음.
 * suggested는 "문장에서 찾음"처럼 서버가 미리 골라 둔 칩 (점선 초록 테두리). 사용자가 확인해야 적용된다.
 */
withDefaults(
  defineProps<{
    /** 선택 여부 (aria-pressed로도 노출됨) */
    selected?: boolean
    /** solid=기본(선택하면 검정), soft=하위 단계(선택하면 연한 초록), outline=흰 바탕 위 여러 개 고르기(테두리, 선택하면 연한 초록) */
    tone?: 'solid' | 'soft' | 'outline'
    /** 미리 골라 둔 제안 (점선 초록 테두리). selected와 같이 쓸 수 있다 */
    suggested?: boolean
    /** 누를 수 없는 표시용 칩 (흐리게, click 을 내지 않는다) */
    readonly?: boolean
  }>(),
  { tone: 'solid', suggested: false, readonly: false },
)

defineEmits<{ click: [event: MouseEvent] }>()
defineSlots<{ default(): unknown }>()
</script>

<template>
  <button
    type="button"
    class="base-chip"
    :class="[`base-chip--${tone}`, { 'base-chip--selected': selected, 'base-chip--suggested': suggested, 'base-chip--readonly': readonly }]"
    :aria-pressed="readonly ? undefined : selected ? 'true' : 'false'"
    :disabled="readonly || undefined"
    @click="$emit('click', $event)"
  >
    <slot />
  </button>
</template>

<style scoped>
.base-chip {
  position: relative;
  height: 36px;
  padding: 0 var(--space-4);
  border-radius: var(--radius-full);
  border: 1px solid var(--color-border-dashed);
  background: var(--color-bg-surface);
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  cursor: pointer;
}

.base-chip::after {
  content: '';
  position: absolute;
  inset-inline: 0;
  height: var(--size-touch);
  top: 50%;
  transform: translateY(-50%);
}

.base-chip--selected {
  background: var(--color-bg-inverse);
  border-color: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
}

.base-chip--soft {
  padding: 0 var(--space-3);
  border-color: var(--color-border-subtle);
  font-weight: var(--weight-semibold);
}

.base-chip--soft.base-chip--selected {
  background: var(--color-bg-brand-soft);
  border-color: var(--color-brand);
  color: var(--color-text-brand-strong);
  font-weight: var(--weight-heavy);
}

.base-chip--outline.base-chip--selected {
  background: var(--color-bg-brand-soft);
  border-color: var(--color-brand);
  color: var(--color-text-brand-strong);
}

.base-chip--readonly {
  border-style: solid;
  background: var(--color-bg-disabled);
  color: var(--color-text-muted);
  cursor: default;
}

.base-chip--suggested {
  border: 2px dashed var(--color-brand);
}
</style>
