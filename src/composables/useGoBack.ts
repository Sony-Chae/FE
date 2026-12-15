import { useRouter, type RouteLocationRaw } from 'vue-router'

/**
 * 화면 안의 "뒤로". 새 기록을 쌓지 않으므로 두 화면을 맴돌지 않는다.
 * - to 없음: 바로 전 화면. 주소로 바로 열어 전 화면이 없으면 fallback
 * - to 있음: 항상 그 화면. 바로 전 화면이 to면 되돌아가고, 아니면 지금 화면을 to로 바꾼다
 */
export function useGoBack() {
  const router = useRouter()
  return (to?: RouteLocationRaw, fallback: RouteLocationRaw = '/') => {
    // vue-router가 history.state에 적어 두는 바로 전 화면 주소. 앱 밖에서 왔으면 null
    const previous = window.history.state?.back as string | null | undefined
    const returns = previous && (!to || router.resolve(previous).path === router.resolve(to).path)
    return returns ? router.back() : router.replace(to ?? fallback)
  }
}
