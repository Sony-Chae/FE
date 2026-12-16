/**
 * 토스페이먼츠 결제창 (V2 위젯).
 *
 * npm 패키지 대신 공식 스크립트를 올린다 — PG SDK 는 토스가 배포하는 최신본을 그대로 쓰는 쪽이
 * 안전하고, 번들에 넣을 이유가 없다.
 *
 * **키 짝이 맞아야 한다.** 서버가 `gsk`(주문서형) 시크릿 키를 쓰므로 프론트는 짝인 `gck` 를 쓰고
 * `widgets()` 흐름만 된다. `ck` 를 쓰면 `INVALID_API_KEY`, `payment()` 를 쓰면
 * `NOT_SUPPORTED_WIDGET_KEY` 가 난다.
 *
 * 금액·주문번호는 **서버가 만든 값을 그대로** 넘긴다. 프론트에서 만들면 위조를 승인하게 된다.
 */
const SDK_URL = 'https://js.tosspayments.com/v2/standard'

export const tossClientKey = import.meta.env.VITE_TOSS_CLIENT_KEY as string | undefined
export const isTossConfigured = Boolean(tossClientKey)

type Widgets = {
  setAmount(v: { currency: 'KRW'; value: number }): Promise<void>
  renderPaymentMethods(v: { selector: string; variantKey?: string }): Promise<void>
  renderAgreement(v: { selector: string; variantKey?: string }): Promise<void>
  requestPayment(v: Record<string, unknown>): Promise<void>
}

let loading: Promise<(key: string) => { widgets(v: { customerKey: string }): Widgets }> | null = null

const loadSdk = () => {
  loading ??= new Promise((resolve, reject) => {
    const done = () => {
      const factory = (window as unknown as { TossPayments?: unknown }).TossPayments
      factory ? resolve(factory as never) : reject(new Error('토스 SDK 를 불러오지 못했어요'))
    }
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SDK_URL}"]`)
    if (existing) return existing.dataset.loaded ? done() : existing.addEventListener('load', done)
    const el = document.createElement('script')
    el.src = SDK_URL
    el.onload = () => {
      el.dataset.loaded = '1'
      done()
    }
    el.onerror = () => reject(new Error('토스 SDK 를 불러오지 못했어요'))
    document.head.appendChild(el)
  })
  return loading
}

/** 결제수단·약관 UI 를 그려 둔다. 사용자가 고른 뒤 requestPayment 를 부를 수 있다 */
export const renderPaymentWidget = async (amount: number, methodSelector: string, agreementSelector: string) => {
  if (!tossClientKey) throw new Error('VITE_TOSS_CLIENT_KEY 가 없어요')
  const TossPayments = await loadSdk()
  // 비회원 결제. 회원 구분이 필요해지면 customerKey 를 우리 사용자 id 기반으로 바꾼다
  const widgets = TossPayments(tossClientKey).widgets({ customerKey: 'ANONYMOUS' })
  await widgets.setAmount({ currency: 'KRW', value: amount })
  await widgets.renderPaymentMethods({ selector: methodSelector, variantKey: 'DEFAULT' })
  await widgets.renderAgreement({ selector: agreementSelector, variantKey: 'AGREEMENT' })
  return widgets
}

/**
 * 결제창을 띄운다. 끝나면 토스가 successUrl·failUrl 로 돌려보낸다.
 *
 * successUrl 에는 우리 식별자를 **`orderId` 가 아닌 이름으로** 붙여야 한다 —
 * 토스가 자기 `orderId`(= 우리 pgOrderId)를 같은 이름으로 덧붙여 겹친다.
 */
export const requestTossPayment = (
  widgets: Widgets,
  v: { orderId: string; orderName: string; successUrl: string; failUrl: string },
) => widgets.requestPayment({ ...v, customerEmail: undefined, customerName: undefined })
