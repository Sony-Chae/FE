import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchMe, loginWithKakaoCode, requestLogout, requestWithdraw } from '@/api/auth'
import { reissue, setAccessToken, setSessionLostHandler, toApiError } from '@/api/http'
import type { UserResponse } from '@/types/domain'
import { AI_CART_CHAT_KEY } from '@/utils/aiCartDraft'

/**
 * 로그인 상태. 토큰 자체는 http.ts가 메모리에 들고 있고, 여기서는 로그인 여부와 내 정보만 다룬다.
 */
export const useAuthStore = defineStore('auth', () => {
  const loggedIn = ref(false)
  const user = ref<UserResponse | null>(null)

  /** 방금 탈퇴했는지. 로그인 화면이 "로그인이 풀렸어요" 대신 탈퇴 안내를 띄우는 데 쓴다 */
  const withdrawn = ref(false)

  const clear = () => {
    // 다른 사람이 같은 브라우저로 로그인해도 AI 장보기 대화가 보이지 않게
    localStorage.removeItem(AI_CART_CHAT_KEY)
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
    withdrawn.value = false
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

  /** 회원 탈퇴. 앞 요청이 응답만 못 받은 채 끝났을 수 있어, 이미 탈퇴한 회원(404)도 성공으로 본다 */
  const withdraw = async () => {
    try {
      await requestWithdraw()
    } catch (e) {
      if (toApiError(e).code !== 'USER404-NOT_FOUND') throw e
    }
    withdrawn.value = true
    clear()
  }

  return { isLoggedIn: computed(() => loggedIn.value), user, init, login, loadUser, logout, withdrawn, withdraw }
})
