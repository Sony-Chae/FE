import { computed, onBeforeUnmount, onMounted, ref, toValue, type MaybeRefOrGetter } from 'vue'

export interface CountdownOptions {
  /**
   * 서버 기준 현재 시각(ISO). API의 serverTime을 넘기면
   * 기기 시계가 틀려도 모든 사용자가 같은 남은 시간을 본다.
   */
  serverTime?: string
  /** 진행률(bar) 계산용 전체 길이(ms). 예: 예약 5분 = 300_000 */
  totalMs?: number
}

/**
 * 목표 시각까지 남은 시간을 1초마다 계산한다.
 * 원리: 마운트 시점에 (서버 시각 - 기기 시각) 오프셋을 한 번 구해 두고,
 * 이후에는 Date.now() + 오프셋을 "보정된 현재"로 쓴다.
 * setInterval은 탭이 백그라운드면 지연될 수 있어서,
 * 매 tick마다 누적 감산이 아니라 목표 시각과의 차이를 다시 계산한다.
 */
export function useCountdown(target: MaybeRefOrGetter<string | number | Date>, options: CountdownOptions = {}) {
  const offset = options.serverTime ? new Date(options.serverTime).getTime() - Date.now() : 0
  const now = ref(Date.now() + offset)
  let timer: ReturnType<typeof setInterval> | undefined

  onMounted(() => {
    timer = setInterval(() => {
      now.value = Date.now() + offset
    }, 1000)
  })
  onBeforeUnmount(() => clearInterval(timer))

  const remainingMs = computed(() => Math.max(0, new Date(toValue(target)).getTime() - now.value))
  const pad = (n: number) => String(n).padStart(2, '0')

  const hours = computed(() => pad(Math.floor(remainingMs.value / 3_600_000)))
  const minutes = computed(() => pad(Math.floor((remainingMs.value % 3_600_000) / 60_000)))
  const seconds = computed(() => pad(Math.floor((remainingMs.value % 60_000) / 1000)))
  const isDone = computed(() => remainingMs.value === 0)
  const progress = computed(() => (options.totalMs ? Math.min(1, remainingMs.value / options.totalMs) : 1))

  /** "04:42" 또는 1시간 이상이면 "01:04:42" */
  const label = computed(() =>
    hours.value === '00' ? `${minutes.value}:${seconds.value}` : `${hours.value}:${minutes.value}:${seconds.value}`,
  )

  return { remainingMs, hours, minutes, seconds, label, isDone, progress }
}
