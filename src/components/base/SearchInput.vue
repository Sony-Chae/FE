<script setup lang="ts">
/**
 * 검색 입력창. 라벨은 화면에 안 보이지만 스크린리더에는 읽힌다.
 * to를 주면 입력창 모양의 링크가 된다 (홈·검색 결과에서 검색 화면으로 이동).
 */
import { onMounted, useId, useTemplateRef } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import BaseIcon from './BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    /** 스크린리더용 라벨 */
    label?: string
    /** 안내 문구 */
    placeholder?: string
    /** 최대 글자 수 */
    maxlength?: number
    /** 화면이 열리면 바로 입력할 수 있게 포커스 */
    autofocus?: boolean
    /** 누르면 이동할 곳. 주면 입력 대신 링크로 동작 */
    to?: RouteLocationRaw
    /** to와 함께: 방문 기록을 쌓지 않고 지금 화면을 바꾼다 */
    replace?: boolean
  }>(),
  { label: '상품 검색', placeholder: '오늘 저녁 뭐 먹지? 검색해 보세요' },
)

/** 입력값 */
const model = defineModel<string>({ default: '' })
const id = useId()
const field = useTemplateRef<HTMLInputElement>('field')

onMounted(() => props.autofocus && field.value?.focus())

/** v-model은 한글 조합이 끝나야 바뀌어서 자동완성이 한 글자씩 늦는다. input 이벤트로 바로 받는다 */
const onInput = (e: Event) => {
  model.value = (e.target as HTMLInputElement).value
}
const clear = () => {
  model.value = ''
  field.value?.focus()
}
</script>

<template>
  <RouterLink v-if="to" :to="to" :replace="replace" class="search-input__field search-input__field--link">
    <span class="sr-only">{{ label }}</span>
    <span class="search-input__text" :class="{ 'search-input__text--empty': !model }">{{ model || placeholder }}</span>
    <BaseIcon name="search" :size="20" />
  </RouterLink>
  <div v-else class="search-input">
    <label :for="id" class="sr-only">{{ label }}</label>
    <input
      :id="id"
      ref="field"
      :value="model"
      type="search"
      enterkeyhint="search"
      autocomplete="off"
      :maxlength="maxlength"
      :placeholder="placeholder"
      class="search-input__field"
      @input="onInput"
    />
    <button v-if="model" type="button" class="search-input__clear" aria-label="검색어 지우기" @click="clear">
      <BaseIcon name="close" :size="18" />
    </button>
  </div>
</template>

<style scoped>
.search-input {
  position: relative;
}

.search-input__field {
  width: 100%;
  height: var(--size-touch);
  padding: 0 var(--size-touch) 0 var(--space-4);
  border: 2px solid var(--color-brand);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
}

.search-input__field::placeholder {
  color: var(--color-text-muted);
}

/* 브라우저 기본 지우기 버튼 대신 아래 버튼을 쓴다 */
.search-input__field::-webkit-search-cancel-button {
  display: none;
}

.search-input__field--link {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding-right: var(--space-3);
  color: var(--color-brand);
  text-decoration: none;
}

.search-input__text {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--color-text-primary);
}

.search-input__text--empty {
  color: var(--color-text-muted);
}

.search-input__clear {
  position: absolute;
  top: 0;
  right: 0;
  width: var(--size-touch);
  height: var(--size-touch);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  cursor: pointer;
}
</style>
