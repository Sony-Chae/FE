<script setup lang="ts">
/**
 * 옆으로 밀어 넘기는 한 줄. 화면보다 긴 탭·칩 목록을 감싼다 (한 장씩 멈추는 배너는 BaseCarousel).
 * - 더 볼 것이 남은 쪽 끝이 흐려져서 넘길 수 있다는 것을 알 수 있다.
 * - 터치는 브라우저 스크롤 그대로, 마우스는 끌어서 넘긴다.
 * - active가 바뀌면 선택된 항목(aria-selected·aria-pressed)을 가운데로 옮긴다.
 */
import { nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'

const props = defineProps<{
  /** 선택된 항목을 구분하는 값. 바뀌면 그 항목이 보이게 스크롤한다 */
  active?: string | number
}>()

defineSlots<{
  /** 한 줄로 놓을 요소들 */
  default(): unknown
}>()

const row = useTemplateRef<HTMLElement>('row')
const moreLeft = ref(false)
const moreRight = ref(false)

const measure = () => {
  const el = row.value
  if (!el) return
  moreLeft.value = el.scrollLeft > 1
  moreRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
}

const showActive = (behavior: ScrollBehavior) => {
  const el = row.value
  const item = el?.querySelector('[aria-selected="true"], [aria-pressed="true"]')
  if (!el || !item) return
  const box = item.getBoundingClientRect()
  const left = el.scrollLeft + box.left - el.getBoundingClientRect().left - (el.clientWidth - box.width) / 2
  el.scrollTo({ left, behavior })
}

let observer: ResizeObserver | undefined
onMounted(() => {
  showActive('instant')
  observer = new ResizeObserver(measure)
  observer.observe(row.value!)
})
onBeforeUnmount(() => observer?.disconnect())
watch(
  () => props.active,
  async () => {
    await nextTick()
    showActive('smooth')
    measure()
  },
)

/* ---------- 마우스로 끌기 ---------- */
let start: { x: number; left: number } | null = null
let dragged = false

const onDown = (e: PointerEvent) => {
  dragged = false
  if (e.pointerType === 'mouse' && e.button === 0 && row.value) start = { x: e.clientX, left: row.value.scrollLeft }
}
const onMove = (e: PointerEvent) => {
  if (!start || !row.value) return
  const moved = e.clientX - start.x
  if (!dragged && Math.abs(moved) > 5) {
    dragged = true
    // 줄 밖으로 나가도 계속 끌리게 한다
    row.value.setPointerCapture(e.pointerId)
  }
  if (dragged) row.value.scrollLeft = start.left - moved
}
const onUp = () => {
  start = null
}
/** 끌다가 놓은 자리의 항목이 눌리지 않게 한다 */
const onClick = (e: MouseEvent) => {
  if (!dragged) return
  dragged = false
  e.preventDefault()
  e.stopPropagation()
}
</script>

<template>
  <div
    ref="row"
    class="swipe-row"
    :class="{ 'swipe-row--more-left': moreLeft, 'swipe-row--more-right': moreRight }"
    @scroll.passive="measure"
    @pointerdown="onDown"
    @pointermove="onMove"
    @pointerup="onUp"
    @pointercancel="onUp"
    @pointerleave="onUp"
    @click.capture="onClick"
  >
    <slot />
  </div>
</template>

<style scoped>
.swipe-row {
  --fade-left: 0px;
  --fade-right: 0px;

  display: flex;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
  user-select: none;

  /* 색이 아니라 투명도만 쓰인다 */
  mask-image: linear-gradient(
    to right,
    transparent,
    var(--color-text-primary) var(--fade-left),
    var(--color-text-primary) calc(100% - var(--fade-right)),
    transparent
  );
}

.swipe-row--more-left {
  --fade-left: var(--space-8);
}

.swipe-row--more-right {
  --fade-right: var(--space-8);
}

.swipe-row::-webkit-scrollbar {
  display: none;
}

.swipe-row > :slotted(*) {
  flex: 0 0 auto;
}
</style>
