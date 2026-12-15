import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchMe, loginWithKakaoCode, requestLogout } from '@/api/auth'
import { reissue, setAccessToken, setSessionLostHandler } from '@/api/http'
import type { UserResponse } from '@/types/domain'

/**
 * 로그인 상태. 토큰 자체는 http.ts가 메모리에 들고 있고, 여기서는 로그인 여부와 내 정보만 다룬다.
 */
export const useAuthStore = defineStore('auth', () => {
  const loggedIn = ref(false)
  const user = ref<UserResponse | null>(null)

  const clear = () => {
    setAccessToken(null)
    loggedIn.value = false
    user.value = null
  }
  setSessionLostHandler(clear)

  let initializing: Promise<void> | null = null
  /** 새로고침하면 메모리의 토큰이 사라지므로 앱을 켤 때 쿠키로 한 번 재발급받는다. 실패하면 비로그인 */
  const init = () => {
    initializing ??= reissue().then(
      () => {
        loggedIn.value = true
      },
      () => {},
    )
    return initializing
  }

  const login = async (authorizationCode: string) => {
    setAccessToken(await loginWithKakaoCode(authorizationCode))
    user.value = null
    loggedIn.value = true
  }

  const loadUser = async () => {
    user.value ??= await fetchMe()
  }

  /** 서버가 리프레시 토큰을 지운 뒤에 로그아웃한다. 실패하면 쿠키가 살아 있으므로 그대로 던진다 */
  const logout = async () => {
    await requestLogout()
    clear()
  }

  return { isLoggedIn: computed(() => loggedIn.value), user, init, login, loadUser, logout }
})
