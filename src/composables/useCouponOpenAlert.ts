import { onBeforeUnmount, onMounted } from 'vue'
import { fetchCouponOpenings, type CouponOpening } from '@/api/coupons'

/** 오픈하고 이만큼 지나면 "열렸어요"라고 알리지 않는다 (휴대폰을 잠갔다 늦게 돌아왔을 때) */
const FRESH_MS = 60_000
/** 남은 회차가 없거나 화면으로 돌아왔을 때, 불러온 지 이만큼 지났으면 다시 불러온다 (자정이 지나면 새 회차가 생긴다) */
const STALE_MS = 60 * 60_000

/**
 * 오늘의 회차 쿠폰(12·14·16·20시)이 열리는 순간 onOpen을 부른다. 앱 전체에서 한 번만 쓴다 (App.vue).
 * 서버 알림 없이, GET /api/coupons/today의 "오픈까지 남은 초"로 시간을 맞춘다.
 * 오픈 순간에는 서버를 부르지 않는다. 모든 사용자가 동시에 요청하면 쿠폰 받기가 느려진다.
 */
export function useCouponOpenAlert(onOpen: (coupon: CouponOpening) => void) {
  let openings: CouponOpening[] = []
  let loadedAt = 0
  let stopped = false
  let timer: ReturnType<typeof setTimeout> | undefined

  /** 열린 회차를 알리고 다음 회차에 타이머를 맞춘다. 오늘 회차가 다 열렸으면 한 시간마다 새 회차가 생겼는지 본다 */
  const check = () => {
    clearTimeout(timer)
    // 안 보이는 동안에는 알리지 않는다. 돌아왔을 때 다시 확인한다
    if (stopped || document.hidden) return
    const now = Date.now()
    const opened = openings.filter((c) => c.opensAt <= now)
    openings = openings.filter((c) => c.opensAt > now)
    const latest = opened.at(-1)
    if (latest && now - latest.opensAt < FRESH_MS) onOpen(latest)
    timer = openings[0] ? setTimeout(check, openings[0].opensAt - now) : setTimeout(load, STALE_MS)
  }

  /** 부가 기능이라서 실패하면 조용히 넘어가고, 화면으로 돌아오거나 한 시간이 지나면 다시 시도한다 */
  const load = async () => {
    const result = await fetchCouponOpenings().catch(() => null)
    if (result) {
      openings = result
      loadedAt = Date.now()
    }
    check()
  }

  const onVisible = () => {
    if (document.hidden) return
    check()
    if (Date.now() - loadedAt > STALE_MS) load()
  }

  onMounted(() => {
    load()
    document.addEventListener('visibilitychange', onVisible)
  })
  onBeforeUnmount(() => {
    stopped = true
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', onVisible)
  })
}
