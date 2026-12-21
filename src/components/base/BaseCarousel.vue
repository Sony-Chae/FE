<script setup lang="ts">
/**
 * 좌우로 넘기는 슬라이드 + 아래 점(•••) 표시. 홈 쿠폰 배너에 쓴다.
 * 슬라이드는 기본 슬롯에 같은 너비 요소로 넣는다 (각 요소가 한 장).
 *
 * 동작 원리
 * - 넘기기는 CSS scroll-snap(`scroll-snap-type: x mandatory`)으로 한다. 손가락으로 밀면 한 장씩 딱 멈춘다.
 *   JS로 transform을 계산하지 않아서 관성 스크롤·접근성(키보드 스크롤)이 브라우저 기본대로 동작한다.
 * - 현재 몇 번째인지는 scroll 이벤트에서 `scrollLeft / clientWidth`를 반올림해 구한다.
 * - 점을 누르면 `scrollTo({ left: index * clientWidth, behavior: 'smooth' })`로 이동한다.
 * - autoplay(ms)를 주면 그 간격으로 다음 장으로 넘긴다. 사용자가 만지는 동안(pointerdown~up)은 멈춘다.
 */
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 슬라이드 개수 (점 개수) */
    count: number
    /** 스크린리더용 이름 (예: "쿠폰 이벤트") */
    label: string
    /** 자동 넘김 간격(ms). 0이면 끔 */
    autoplay?: number
  }>(),
  { autoplay: 0 },
)

defineSlots<{
  /** 슬라이드들. 각 요소에 class 지정 없이 넣으면 한 장 = 컨테이너 너비 */
  default(): unknown
}>()

const track = useTemplateRef<HTMLDivElement>('track')
/** 현재 보이는 슬라이드 (0부터) */
const index = defineModel<number>('index', { default: 0 })

const onScroll = () => {
  const el = track.value
  if (el && el.clientWidth) index.value = Math.round(el.scrollLeft / el.clientWidth)
}
const go = (i: number) => {
  const el = track.value
  if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
}

const holding = ref(false)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  if (props.autoplay > 0) {
    timer = setInterval(() => {
      if (!holding.value) go((index.value + 1) % props.count)
    }, props.autoplay)
  }
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section class="carousel" aria-roledescription="carousel" :aria-label="label">
    <div
      ref="track"
      class="carousel__track"
      @scroll.passive="onScroll"
      @pointerdown="holding = true"
      @pointerup="holding = false"
      @pointerleave="holding = false"
    >
      <slot />
    </div>
    <div v-if="count > 1" class="carousel__dots" role="tablist" :aria-label="`${label} 넘기기`">
      <button
        v-for="i in count"
        :key="i"
        type="button"
        role="tab"
        class="carousel__dot"
        :class="{ 'carousel__dot--active': index === i - 1 }"
        :aria-selected="index === i - 1"
        :aria-label="`${i}번 배너`"
        @click="go(i - 1)"
      />
    </div>
  </section>
</template>

<style scoped>
.carousel {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.carousel__track {
  display: flex;
  gap: 0;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  border-radius: var(--radius-xl);
}

.carousel__track::-webkit-scrollbar {
  display: none;
}

.carousel__track > :deep(*) {
  flex: 0 0 100%;
  scroll-snap-align: start;
}

.carousel__dots {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--space-1-5);
}

/* 점은 6px이지만 터치 영역은 넓힌다 */
.carousel__dot {
  position: relative;
  width: 6px;
  height: 6px;
  padding: 0;
  border: 0;
  border-radius: var(--radius-dot);
  background: var(--color-border-dashed);
  cursor: pointer;
  transition: width var(--duration-base) var(--ease-out);
}

.carousel__dot::after {
  content: '';
  position: absolute;
  inset: -10px -4px;
}

.carousel__dot--active {
  width: 18px;
  background: var(--color-text-primary);
}
</style>
