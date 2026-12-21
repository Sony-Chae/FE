<script setup lang="ts">
/**
 * 아래에서 올라오는 시트 (쿠폰 받기 결과, 예약 만료 안내).
 * v-model(open)으로 열고 닫는다. 바깥(어두운 배경) 클릭·Esc로 닫힌다. dismissible=false면 막는다.
 * Teleport로 body에 붙어서 부모 overflow에 잘리지 않는다.
 */
import { onBeforeUnmount, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 스크린리더용 제목 id 연결에 쓰는 제목 */
    label: string
    /** 바깥 클릭/Esc로 닫기 허용 */
    dismissible?: boolean
  }>(),
  { dismissible: true },
)

/** 열림 여부 */
const open = defineModel<boolean>('open', { default: false })

defineSlots<{ default(): unknown }>()

const close = () => {
  if (props.dismissible) open.value = false
}
const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()

watch(
  open,
  (v) => {
    if (v) window.addEventListener('keydown', onKey)
    else window.removeEventListener('keydown', onKey)
  },
  { immediate: true },
)
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="open" class="bottom-sheet">
        <div class="bottom-sheet__overlay" aria-hidden="true" @click="close" />
        <section class="bottom-sheet__panel" role="dialog" aria-modal="true" :aria-label="label">
          <span class="bottom-sheet__handle" aria-hidden="true" />
          <slot />
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.bottom-sheet {
  position: fixed;
  inset: 0;
  z-index: var(--z-overlay);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.bottom-sheet__overlay {
  position: absolute;
  inset: 0;
  background: var(--color-bg-overlay);
}

/* 시트도 흰 바탕이라 흰 섹션의 좌우 여백을 없애 시트 가장자리에 맞춘다 (PageLayout surface 와 같다) */
.bottom-sheet__panel {
  --section-inset-x: 0;

  position: relative;
  width: 100%;
  max-width: var(--app-max-width);
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--space-3);
  max-height: 90dvh;
  overflow-y: auto;
  padding: var(--space-3-5) var(--space-5-5) calc(var(--space-6-5) + var(--safe-bottom));
  border-radius: var(--radius-sheet) var(--radius-sheet) 0 0;
  background: var(--color-bg-surface);
}

/* 내용이 길어 스크롤될 때 세로 flex 가 자식을 눌러 납작해지지 않게 (48px 버튼이 21px 알약이 되고, 손잡이가 사라졌었다) */
.bottom-sheet__panel > :slotted(*) {
  flex-shrink: 0;
}

.bottom-sheet__handle {
  flex-shrink: 0;
  align-self: center;
  width: 44px;
  height: 5px;
  border-radius: var(--radius-dot);
  background: var(--color-border-dashed);
}

.sheet-enter-active,
.sheet-leave-active {
  transition: opacity var(--duration-base);
}

.sheet-enter-active .bottom-sheet__panel,
.sheet-leave-active .bottom-sheet__panel {
  transition: transform var(--duration-base) var(--ease-out);
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}

.sheet-enter-from .bottom-sheet__panel,
.sheet-leave-to .bottom-sheet__panel {
  transform: translateY(100%);
}
</style>
