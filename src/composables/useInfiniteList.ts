import { onBeforeUnmount, ref, shallowRef, watch, type Ref } from 'vue'
import { toApiError } from '@/api/http'
import type { CursorPage } from '@/types/domain'

/**
 * 커서 무한 스크롤. 바닥 요소(sentinel)가 화면 가까이 오면 다음 페이지를 이어 붙인다.
 * 필터가 바뀌면 reset()을 부른다. 늦게 도착한 이전 필터의 응답은 버린다.
 *
 * @param fetchPage cursor를 받아 한 페이지를 가져오는 함수
 * @param sentinel 목록 맨 아래 요소
 */
export function useInfiniteList<T>(
  fetchPage: (cursor?: string) => Promise<CursorPage<T>>,
  sentinel: Readonly<Ref<HTMLElement | null>>,
) {
  const items = shallowRef<T[]>([])
  const loading = ref(false)
  /** 한 번이라도 응답을 받았는지 (빈 화면을 로딩 중에 보여 주지 않으려고) */
  const loaded = ref(false)
  const error = ref<string | null>(null)
  const hasNext = ref(true)
  let cursor: string | undefined
  let generation = 0
  let observer: IntersectionObserver | undefined

  /** 다음 페이지 뒤에도 바닥이 보이면 또 불러오도록 관찰을 다시 시작한다 */
  const observe = () => {
    observer?.disconnect()
    if (sentinel.value) observer?.observe(sentinel.value)
  }

  const loadMore = async () => {
    if (loading.value || !hasNext.value) return
    const mine = generation
    loading.value = true
    error.value = null
    try {
      const page = await fetchPage(cursor)
      if (mine !== generation) return
      items.value = [...items.value, ...page.content]
      cursor = page.nextCursor ?? undefined
      hasNext.value = page.hasNext
      loaded.value = true
    } catch (e) {
      if (mine === generation) error.value = toApiError(e).message
    } finally {
      if (mine === generation) loading.value = false
    }
    // 실패했으면 자동으로 반복하지 않는다. 사용자가 "다시 시도"를 누른다
    if (mine === generation && !error.value) requestAnimationFrame(observe)
  }

  const reset = () => {
    generation++
    items.value = []
    cursor = undefined
    hasNext.value = true
    loaded.value = false
    loading.value = false
    return loadMore()
  }

  watch(
    sentinel,
    () => {
      observer ??= new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && !error.value && loadMore(), {
        rootMargin: '400px',
      })
      observe()
    },
    { immediate: true },
  )
  onBeforeUnmount(() => {
    generation++
    observer?.disconnect()
  })

  return { items, loading, loaded, error, hasNext, loadMore, reset }
}
