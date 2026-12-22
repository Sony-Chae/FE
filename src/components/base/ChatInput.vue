<script setup lang="ts">
/**
 * 대화 입력창 + 보내기 버튼 (AI 장보기 하단). Enter 또는 버튼으로 submit 을 보내고 입력을 비운다.
 * voice 를 주면 마이크 버튼이 생긴다: 누르고 말하면 알아들은 문장이 입력창에 들어가고, 보내기는 직접 누른다.
 * 듣기 시작·끝은 listening 으로 알리고, 밖에서 멈추려면 stopVoice() 를 부른다.
 * voiceGuide 를 켜면 마이크가 아직 허용되지 않았을 때 바로 듣지 않고 voiceAsk 로 상태(prompt·denied)를 알린다 —
 * 화면이 안내 시트를 보여 주고, 사용자가 허용 버튼을 누르면 startVoice() 를 부른다 (그때 브라우저 허용 창이 뜬다).
 * 음성 인식을 지원하지 않는 브라우저에서는 마이크 버튼을 그리지 않는다 (useSpeechInput).
 * 빈 값·공백만 있으면 보내지 않는다. 한글 조합 중 Enter 는 무시한다 (조합이 끝날 때 한 번 더 들어온다).
 */
import { computed, useId, watch } from 'vue'
import BaseIcon from './BaseIcon.vue'
import { useSpeechInput } from '@/composables/useSpeechInput'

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
    /** 말로 입력하기 (마이크 버튼) */
    voice?: boolean
    /** 마이크가 허용되지 않았으면 듣기 전에 voiceAsk 로 알린다 (화면이 안내 시트를 보여 줄 때) */
    voiceGuide?: boolean
  }>(),
  { label: '요청 입력', placeholder: '', maxlength: 300, disabled: false, voice: false, voiceGuide: false },
)

const emit = defineEmits<{
  /** 보낼 문장 (앞뒤 공백 제거) */
  submit: [text: string]
  /** 마이크를 쓸 수 없거나 알아듣지 못했을 때의 안내 문장 */
  voiceError: [message: string]
  /** 듣기 시작·끝 (화면이 "듣고 있어요" 를 덮어 보여 줄 때 쓴다) */
  listening: [on: boolean]
  /** voiceGuide: 마이크 허용이 필요하다. prompt=아직 묻지 않음(안내 뒤 startVoice), denied=차단됨(브라우저 설정 안내) */
  voiceAsk: [state: 'prompt' | 'denied']
}>()

/** 입력값 */
const model = defineModel<string>({ default: '' })
const id = useId()
const canSend = computed(() => !props.disabled && model.value.trim().length > 0)

const onInput = (e: Event) => {
  model.value = (e.target as HTMLInputElement).value
}
/** 듣는 동안 알아들은 문장으로 입력창을 채운다 (보내기는 사용자가 누른다) */
const speech = useSpeechInput(
  (text) => (model.value = text.slice(0, props.maxlength)),
  (message) => emit('voiceError', message),
)

watch(speech.listening, (on) => emit('listening', on))

/** 마이크 버튼: 듣는 중이면 멈춘다. voiceGuide 면 허용 상태를 먼저 보고, 허용 전이면 화면에 맡긴다 */
const onMic = async () => {
  if (speech.listening.value) return speech.stop()
  if (!props.voiceGuide) return speech.start()
  const state = await speech.permission()
  if (state === 'granted') speech.start()
  else emit('voiceAsk', state)
}

defineExpose({
  /** 듣기를 멈춘다 (알아들은 문장은 입력창에 남는다) */
  stopVoice: speech.stop,
  /** 듣기를 시작한다 (안내 시트의 허용 버튼에서 부른다. 처음이면 브라우저 허용 창이 뜬다) */
  startVoice: speech.start,
})

const send = (e?: KeyboardEvent) => {
  if (e?.isComposing || !canSend.value) return
  speech.stop()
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
      :placeholder="speech.listening.value ? '듣고 있어요. 말씀해 주세요' : placeholder"
      :maxlength="maxlength"
      :disabled="disabled"
      @input="onInput"
      @keydown.enter.prevent="send($event)"
    />
    <button
      v-if="voice && speech.supported"
      type="button"
      class="chat-input__mic"
      :class="{ 'chat-input__mic--on': speech.listening.value }"
      :disabled="disabled"
      :aria-pressed="speech.listening.value"
      :aria-label="speech.listening.value ? '듣기 멈추기' : '말로 입력하기'"
      @click="onMic"
    >
      <BaseIcon name="mic" :stroke-width="2.2" />
    </button>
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

.chat-input__mic {
  flex: 0 0 auto;
  width: var(--size-btn-md);
  height: var(--size-btn-md);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
  color: var(--color-text-secondary);
  cursor: pointer;
}

/* 듣는 중 */
.chat-input__mic--on {
  border-color: var(--color-brand);
  background: var(--color-bg-brand-soft);
  color: var(--color-text-brand-strong);
}

.chat-input__mic:disabled {
  background: var(--color-bg-disabled);
  color: var(--color-text-muted);
  cursor: default;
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
