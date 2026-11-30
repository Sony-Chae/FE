<script setup lang="ts">
/**
 * 검색 입력창. 라벨은 화면에 안 보이지만 스크린리더에는 읽힌다.
 */
import { useId } from 'vue'

withDefaults(
  defineProps<{
    /** 스크린리더용 라벨 */
    label?: string
    /** 안내 문구 */
    placeholder?: string
  }>(),
  { label: '상품 검색', placeholder: '오늘 저녁 뭐 먹지? 검색해 보세요' },
)

/** 입력값 */
const model = defineModel<string>({ default: '' })
const id = useId()
</script>

<template>
  <div class="search-input">
    <label :for="id" class="sr-only">{{ label }}</label>
    <input :id="id" v-model="model" type="search" :placeholder="placeholder" class="search-input__field" />
  </div>
</template>

<style scoped>
.search-input__field {
  width: 100%;
  height: var(--size-touch);
  padding: 0 var(--space-4);
  border: 2px solid var(--color-brand);
  border-radius: var(--radius-md);
  background: var(--color-bg-surface);
}

.search-input__field::placeholder {
  color: var(--color-text-muted);
}
</style>
