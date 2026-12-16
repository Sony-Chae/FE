import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

/**
 * "로그인이 필요해요" 확인 창의 상태.
 *
 * 왜 바로 안 보내고 묻는가 — 누른 적도 없는 화면으로 끌려가면 사용자는 버그로 본다.
 * 보고 있던 화면을 유지한 채 물어보고, **사용자가 확인해야** 로그인으로 간다.
 *
 * 물어볼 수 없는 경우(앱 첫 진입·세션 만료)는 이걸 쓰지 않는다 —
 * 바탕이 될 화면이 없거나 이미 튕긴 뒤라, 그쪽은 LoginPage 의 안내 줄이 설명한다.
 */
export const useLoginPromptStore = defineStore('loginPrompt', () => {
  /** 로그인 후 돌아올 경로. null 이면 닫힌 상태 */
  const target = ref<string | null>(null)

  const ask = (redirectTo: string) => {
    target.value = redirectTo
  }
  const close = () => {
    target.value = null
  }

  return { target, isOpen: computed(() => target.value !== null), ask, close }
})
