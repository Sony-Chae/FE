/**
 * "이 주문은 장바구니에서 왔고, 결제되면 이 행들을 치워달라" 를 주문서까지 들고 가는 곳.
 *
 * 결제 요청의 `clearCartItemIds` 는 **클라이언트의 의도**다 (BE PaymentRequest 주석).
 * 주문 상품(productId)으로 장바구니를 뒤져 지우면, 바로구매한 상품이 우연히 장바구니에
 * 있을 때 같이 지워진다. 그래서 고른 행의 id 를 그대로 들고 간다.
 *
 * 쿼리가 아니라 sessionStorage 인 이유: 잔액이 모자라면 충전하러 나갔다가 주문서로 돌아온다.
 * 그 왕복마다 값을 실어 나르면 한 번만 빠뜨려도 장바구니가 안 비워진다.
 */
const key = (orderId: number) => `order:${orderId}:cartItems`

/** 장바구니에서 주문서를 만들 때 */
export const rememberCartItems = (orderId: number, cartItemIds: number[]) => {
  if (cartItemIds.length) sessionStorage.setItem(key(orderId), JSON.stringify(cartItemIds))
}

/** 결제할 때. 바로구매면 저장한 적이 없어 undefined 가 되고, 서버는 아무것도 지우지 않는다 */
export const takeCartItems = (orderId: number): number[] | undefined => {
  const raw = sessionStorage.getItem(key(orderId))
  if (!raw) return undefined
  try {
    const ids = JSON.parse(raw)
    return Array.isArray(ids) && ids.length ? ids : undefined
  } catch {
    return undefined
  }
}

/** 결제가 끝나면 치운다 */
export const forgetCartItems = (orderId: number) => {
  sessionStorage.removeItem(key(orderId))
  sessionStorage.removeItem(walletOnlyKey(orderId))
}

const walletOnlyKey = (orderId: number) => `order:${orderId}:walletOnly`

/**
 * AI 장보기에서 만든 주문은 잔액으로만 결제한다 (2026-12-21 정했다). 충전하러 나갔다 와도 남도록 위와 같은 곳에 둔다.
 * 화면에서 고르지 못하게 할 뿐 서버가 막는 장치는 아니다.
 */
export const rememberWalletOnly = (orderId: number) => sessionStorage.setItem(walletOnlyKey(orderId), '1')

export const isWalletOnly = (orderId: number) => sessionStorage.getItem(walletOnlyKey(orderId)) === '1'

const aiCartDraftKey = (orderId: number) => `order:${orderId}:aiCartDraft`

/**
 * AI 장보기에서 만든 주문이 어느 AI 장바구니에서 왔는지. 결제 완료 화면이 [AI 장바구니로 돌아가기] 를 보여 주는 데 쓴다.
 * 결제가 끝나도 지우지 않는다 (완료 화면을 새로 고쳐도 버튼이 남게. 탭을 닫으면 사라진다)
 */
export const rememberAiCartDraft = (orderId: number, draftId: number) =>
  sessionStorage.setItem(aiCartDraftKey(orderId), String(draftId))

export const aiCartDraftOf = (orderId: number): number | null => {
  const id = Number(sessionStorage.getItem(aiCartDraftKey(orderId)))
  return Number.isInteger(id) && id > 0 ? id : null
}
