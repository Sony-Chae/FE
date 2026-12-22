<script setup lang="ts">
/**
 * 아래에서 올라오는 시트 (쿠폰 받기 결과, 예약 만료 안내).
 * v-model(open)으로 열고 닫는다. 바깥(어두운 배경) 클릭·Esc, 또는 위쪽 손잡이를 잡고 아래로 끌어내리면 닫힌다. dismissible=false면 막는다.
 * 손잡이는 내용이 길어 스크롤돼도 시트 위쪽에 붙어 있다. 조금만 끌다 놓으면 제자리로 돌아온다.
 * Teleport로 body에 붙어서 부모 overflow에 잘리지 않는다.
 */
import { onBeforeUnmount, ref, watch } from 'vue'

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

/** 손잡이를 끌어내린 거리(px). 놓았을 때 CLOSE_DISTANCE 이상이거나 빠르게 내렸으면 닫는다 */
const CLOSE_DISTANCE = 96
const CLOSE_SPEED = 0.6
const drag = ref(0)
const dragging = ref(false)
let startY = 0
let lastY = 0
let lastT = 0
let speed = 0

const onDragStart = (e: PointerEvent) => {
  if (!props.dismissible) return
  dragging.value = true
  startY = lastY = e.clientY
  lastT = e.timeStamp
  speed = 0
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
const onDragMove = (e: PointerEvent) => {
  if (!dragging.value) return
  const dt = e.timeStamp - lastT
  if (dt > 0) speed = (e.clientY - lastY) / dt
  lastY = e.clientY
  lastT = e.timeStamp
  drag.value = Math.max(0, e.clientY - startY)
}
const onDragEnd = () => {
  if (!dragging.value) return
  dragging.value = false
  if (drag.value >= CLOSE_DISTANCE || (drag.value > 0 && speed >= CLOSE_SPEED)) close()
  else drag.value = 0
}

watch(
  open,
  (v) => {
    if (v) drag.value = 0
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
        <section
          class="bottom-sheet__panel"
          :class="{ 'bottom-sheet__panel--dragging': dragging }"
          :style="{ '--sheet-drag': `${drag}px` }"
          role="dialog"
          aria-modal="true"
          :aria-label="label"
        >
          <div
            class="bottom-sheet__grab"
            :class="{ 'bottom-sheet__grab--fixed': !dismissible }"
            aria-hidden="true"
            @pointerdown="onDragStart"
            @pointermove="onDragMove"
            @pointerup="onDragEnd"
            @pointercancel="onDragEnd"
          >
            <span class="bottom-sheet__handle" />
          </div>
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
  transform: translateY(var(--sheet-drag, 0));
  transition: transform var(--duration-base) var(--ease-out);
}

/* 끄는 동안은 손가락을 그대로 따라온다 */
.bottom-sheet__panel--dragging {
  transition: none;
}

/* 내용이 길어 스크롤될 때 세로 flex 가 자식을 눌러 납작해지지 않게 (48px 버튼이 21px 알약이 되고, 손잡이가 사라졌었다) */
.bottom-sheet__panel > :slotted(*) {
  flex-shrink: 0;
}

/* 손잡이를 잡는 영역: 시트 너비 전체, 스크롤돼도 위쪽에 붙는다. 세로 끌기를 브라우저 스크롤에 뺏기지 않게 touch-action 을 끈다 */
.bottom-sheet__grab {
  position: sticky;
  top: calc(-1 * var(--space-3-5));
  z-index: 1;
  flex-shrink: 0;
  display: flex;
  justify-content: center;
  margin: calc(-1 * var(--space-3-5)) calc(-1 * var(--space-5-5)) calc(-1 * var(--space-3));
  padding: var(--space-3-5) 0 var(--space-3);
  border-radius: var(--radius-sheet) var(--radius-sheet) 0 0;
  background: var(--color-bg-surface);
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.bottom-sheet__panel--dragging .bottom-sheet__grab {
  cursor: grabbing;
}

.bottom-sheet__grab--fixed {
  cursor: default;
}

.bottom-sheet__handle {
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
