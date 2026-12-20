<script setup lang="ts">
/**
 * 대화 입력창 + 보내기 버튼 (AI 장보기 하단). Enter 또는 버튼으로 submit 을 보내고 입력을 비운다.
 * 빈 값·공백만 있으면 보내지 않는다. 한글 조합 중 Enter 는 무시한다 (조합이 끝날 때 한 번 더 들어온다).
 */
import { computed, useId } from 'vue'
import BaseIcon from './BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    /** 스크린리더용 라벨 */
    label?: string
    /** 안내 문구 */
    placeholder?: string
    /** 최대 글자 수 */
    maxlength?: number
    /** 보내는 중처럼 입력을 막을 때 */
    disabled?: boolean
  }>(),
  { label: '요청 입력', placeholder: '', maxlength: 300, disabled: false },
)

const emit = defineEmits<{
  /** 보낼 문장 (앞뒤 공백 제거) */
  submit: [text: string]
}>()

/** 입력값 */
const model = defineModel<string>({ default: '' })
const id = useId()
const canSend = computed(() => !props.disabled && model.value.trim().length > 0)

const onInput = (e: Event) => {
  model.value = (e.target as HTMLInputElement).value
}
const send = (e?: KeyboardEvent) => {
  if (e?.isComposing || !canSend.value) return
  emit('submit', model.value.trim())
  model.value = ''
}
</script>

<template>
  <form class="chat-input" @submit.prevent="send()">
    <label :for="id" class="sr-only">{{ label }}</label>
    <input
      :id="id"
      class="chat-input__field"
      type="text"
      enterkeyhint="send"
      autocomplete="off"
      :value="model"
      :placeholder="placeholder"
      :maxlength="maxlength"
      :disabled="disabled"
      @input="onInput"
      @keydown.enter.prevent="send($event)"
    />
    <button type="submit" class="chat-input__send" :disabled="!canSend" aria-label="보내기">
      <BaseIcon name="send" :stroke-width="2.4" />
    </button>
  </form>
</template>

<style scoped>
.chat-input {
  display: flex;
  gap: var(--space-2);
}

.chat-input__field {
  flex: 1 1 auto;
  min-width: 0;
  height: var(--size-btn-md);
  padding: 0 var(--space-4);
  border: 2px solid var(--color-brand);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
  font-size: var(--text-md);
}

.chat-input__field::placeholder {
  color: var(--color-text-muted);
}

.chat-input__field:disabled {
  border-color: var(--color-border-strong);
  background: var(--color-bg-disabled);
}

.chat-input__send {
  flex: 0 0 auto;
  width: var(--size-btn-md);
  height: var(--size-btn-md);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: var(--radius-md);
  background: var(--color-bg-brand);
  color: var(--color-text-on-brand);
  cursor: pointer;
}

.chat-input__send:active {
  background: var(--color-brand-pressed);
}

.chat-input__send:disabled {
  background: var(--color-bg-disabled);
  color: var(--color-text-muted);
  cursor: default;
}
</style>
