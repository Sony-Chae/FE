<script setup lang="ts">
/**
 * 남은 시간 표시. 같은 "남은 시간"을 화면마다 다른 모양으로 보여 준다.
 * - chip: 홈 배너의 작은 흰 칩 (00:04:12)
 * - hero: 타임세일 화면의 큰 노란 블록 (시간/분/초 라벨)
 * - pill: 상품 상세 이미지 위 "종료까지 12:48"
 * - bar: 주문서 상단 예약 타이머 + 진행 바 (5분 재고 예약)
 *
 * 시간 계산은 useCountdown composable에서 하고, 이 컴포넌트는 표현만 한다.
 * 0이 되면 `done` 이벤트를 한 번 보낸다 → 화면에서 만료 시트를 띄우는 등 처리.
 */
import { watch } from 'vue'
import { useCountdown } from '@/composables/useCountdown'

const props = withDefaults(
  defineProps<{
    /** 목표 시각 (ISO 문자열, ms, Date) */
    until: string | number | Date
    variant?: 'chip' | 'hero' | 'pill' | 'bar'
    /** API의 serverTime. 넘기면 기기 시계 오차를 보정 */
    serverTime?: string
    /** chip/pill 앞 라벨, bar 안내 문구 */
    label?: string
    /** bar 진행률 계산용 전체 길이(ms) */
    totalMs?: number
  }>(),
  { variant: 'chip', label: '', totalMs: 300_000 },
)

const emit = defineEmits<{
  /** 남은 시간이 0이 됨 */
  done: []
}>()

const { hours, minutes, seconds, label: timeLabel, isDone, progress } = useCountdown(() => props.until, {
  serverTime: props.serverTime,
  totalMs: props.totalMs,
})

watch(isDone, (v) => v && emit('done'))
</script>

<template>
  <span v-if="variant === 'chip'" class="cd-chip tabular" role="timer">
    <span v-if="label" class="cd-chip__label">{{ label }}</span>
    <span class="cd-chip__num">{{ hours }}</span>:<span class="cd-chip__num">{{ minutes }}</span>:<span class="cd-chip__num">{{ seconds }}</span>
  </span>

  <div v-else-if="variant === 'hero'" class="cd-hero tabular" role="timer" :aria-label="`${hours}시간 ${minutes}분 ${seconds}초 남음`">
    <div class="cd-hero__unit"><span class="cd-hero__num">{{ hours }}</span><span class="cd-hero__cap">시간</span></div>
    <span class="cd-hero__sep" aria-hidden="true">:</span>
    <div class="cd-hero__unit"><span class="cd-hero__num">{{ minutes }}</span><span class="cd-hero__cap">분</span></div>
    <span class="cd-hero__sep" aria-hidden="true">:</span>
    <div class="cd-hero__unit"><span class="cd-hero__num cd-hero__num--sec">{{ seconds }}</span><span class="cd-hero__cap">초</span></div>
  </div>

  <span v-else-if="variant === 'pill'" class="cd-pill tabular" role="timer">{{ label }} {{ timeLabel }}</span>

  <div v-else class="cd-bar" :class="{ 'cd-bar--done': isDone }" role="timer">
    <div class="cd-bar__row">
      <span class="cd-bar__label">{{ isDone ? '재고 예약 시간이 끝났어요' : label }}</span>
      <strong class="cd-bar__time tabular">{{ timeLabel }}</strong>
    </div>
    <div class="cd-bar__track" aria-hidden="true">
      <div class="cd-bar__fill" :style="{ width: `${progress * 100}%` }" />
    </div>
  </div>
</template>

<style scoped>
/* chip */
.cd-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1-5);
  font-weight: var(--weight-black);
}

.cd-chip__label {
  font-size: var(--text-xs);
  font-weight: var(--weight-regular);
  color: var(--color-text-on-inverse-muted);
}

.cd-chip__num {
  padding: var(--space-half) var(--space-1-5);
  border-radius: var(--radius-xs);
  background: var(--color-bg-surface);
  color: var(--color-text-primary);
  font-size: var(--text-body-lg);
}

/* hero */
.cd-hero {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.cd-hero__unit {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
}

.cd-hero__num {
  width: 72px;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  background: var(--color-highlight);
  color: var(--color-text-primary);
  font-size: var(--text-timer);
  font-weight: var(--weight-black);
}

.cd-hero__num--sec {
  background: var(--color-bg-surface);
  color: var(--color-text-sale);
}

.cd-hero__cap {
  font-size: var(--text-caption);
  color: var(--color-text-on-inverse-muted);
}

.cd-hero__sep {
  padding-bottom: var(--space-5);
  font-size: var(--text-total);
  font-weight: var(--weight-black);
}

/* pill */
.cd-pill {
  display: inline-flex;
  padding: var(--space-1-5) var(--space-2-5);
  border-radius: var(--radius-full);
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
  font-size: var(--text-xs);
  font-weight: var(--weight-heavy);
}

/* bar */
.cd-bar {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-2-5) var(--space-4) var(--space-3);
  background: var(--color-sale);
  color: var(--color-text-on-brand);
}

.cd-bar--done {
  background: var(--color-text-muted);
}

.cd-bar__row {
  display: flex;
  align-items: center;
  gap: var(--space-2-5);
}

.cd-bar__label {
  flex: 1 1 auto;
  font-size: var(--text-sm);
}

.cd-bar__time {
  font-size: var(--text-heading);
  font-weight: var(--weight-black);
}

.cd-bar__track {
  height: 6px;
  border-radius: var(--radius-dot);
  background: var(--color-sale-pressed);
  overflow: hidden;
}

.cd-bar__fill {
  height: 100%;
  background: var(--color-highlight);
  transition: width 1s linear;
}
</style>
