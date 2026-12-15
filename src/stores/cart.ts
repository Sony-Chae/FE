import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { addCartItem, deleteCartItem, fetchCart, updateCartItem } from '@/api/cart'
import { toApiError } from '@/api/http'
import { useAuthStore } from '@/stores/auth'
import type { CartItem } from '@/types/domain'

/** 수량 버튼을 연달아 누를 때 마지막 값만 보내려고 기다리는 시간 */
const QUANTITY_DELAY = 300

/**
 * 장바구니. 헤더 배지와 장바구니 화면이 같은 목록을 본다.
 * - 로그인하면 불러오고, 로그아웃하면 비운다.
 * - 수량·삭제는 화면에 먼저 반영하고 서버에 보낸다. 실패하면 서버 목록으로 되돌린다.
 * - 요청은 한 번에 하나씩 보낸다. 순서가 뒤바뀌면 예전 수량이 마지막에 저장될 수 있다.
 */
export const useCartStore = defineStore('cart', () => {
  const auth = useAuthStore()
  const items = ref<CartItem[]>([])
  /** 한 번이라도 불러왔는지 (불러오기 전에 "비어 있어요"를 보여 주지 않으려고) */
  const loaded = ref(false)
  const error = ref('')

  /** 화면의 목록이 바뀔 때마다 올린다. 요청하는 사이에 바뀌었으면 그 응답으로 덮어쓰지 않는다 */
  let revision = 0
  let queue: Promise<unknown> = Promise.resolve()
  /** 아직 보내지 않고 줄 서 있는 요청 수 */
  let waiting = 0
  const timers = new Map<number, ReturnType<typeof setTimeout>>()

  const enqueue = <T>(request: () => Promise<T>) => {
    waiting++
    const result = queue.then(() => {
      waiting--
      return request()
    })
    queue = result.catch(() => {})
    return result
  }
  const sync = async (request: () => Promise<CartItem[]>) => {
    const mine = revision
    const next = await request()
    // 보낼 변경이 남아 있으면 이 응답에는 그 변경이 없다. 마지막 응답만 반영한다
    if (mine === revision && !timers.size && !waiting) {
      items.value = next
      loaded.value = true
    }
  }

  const load = async () => {
    if (!auth.isLoggedIn) return
    error.value = ''
    try {
      await enqueue(() => sync(fetchCart))
    } catch (e) {
      error.value = toApiError(e).message
    }
  }

  /** 실패한 변경을 서버 상태로 되돌리고 이유를 보여 준다 */
  const recover = async (e: unknown) => {
    await load()
    error.value = toApiError(e).message
  }

  /** 담기. 실패하면 던진다 (담기 버튼이 있는 화면에서 알린다) */
  const add = (productId: number, quantity = 1) => enqueue(() => sync(() => addCartItem(productId, quantity)))

  const setQuantity = (cartItemId: number, quantity: number) => {
    const item = items.value.find((i) => i.cartItemId === cartItemId)
    if (!item) return
    revision++
    error.value = ''
    item.quantity = quantity
    item.lineAmount = item.product.salePrice * quantity
    if (item.stockStatus === 'INSUFFICIENT' && quantity <= item.stockQuantity) item.stockStatus = 'LOW_STOCK'
    clearTimeout(timers.get(cartItemId))
    timers.set(
      cartItemId,
      setTimeout(() => {
        timers.delete(cartItemId)
        enqueue(() => sync(() => updateCartItem(cartItemId, quantity))).catch(recover)
      }, QUANTITY_DELAY),
    )
  }

  const remove = async (ids: number[]) => {
    revision++
    error.value = ''
    ids.forEach((id) => {
      clearTimeout(timers.get(id))
      timers.delete(id)
    })
    items.value = items.value.filter((i) => !ids.includes(i.cartItemId))
    try {
      // 여러 개를 한 번에 지우는 API는 없다
      for (const id of ids) await enqueue(() => deleteCartItem(id))
    } catch (e) {
      // 다른 기기에서 이미 지운 항목(404)이어도 목록만 다시 맞추면 된다
      if (toApiError(e).code === 'CART404-NOT_FOUND') await load()
      else await recover(e)
    }
  }

  watch(
    () => auth.isLoggedIn,
    (loggedIn) => {
      revision++
      timers.forEach(clearTimeout)
      timers.clear()
      items.value = []
      loaded.value = false
      error.value = ''
      if (loggedIn) load()
    },
    { immediate: true },
  )

  return { items, loaded, error, count: computed(() => items.value.length), load, add, setQuantity, remove }
})
