/**
 * 토스페이먼츠 결제창 (SDK v2, **개별 연동 `payment()`**).
 *
 * 주문서형·결제창형(`widgets()`)이 아니라 개별 연동을 쓴다 —
 * `gsk`/`gck` 키는 **전자결제 신청 이후에만** 발급되고, 신청 전에는 `sk`/`ck` 만 받을 수 있다.
 * 우리 상점 키를 써야 대시보드·웹훅을 쓸 수 있어서 이쪽을 골랐다.
 * (`ck` 로 `widgets()` 를 부르거나 `gck` 로 `payment()` 를 부르면 키 오류가 난다)
 *
 * npm 패키지 대신 공식 스크립트를 올린다 — PG SDK 는 토스가 배포하는 최신본을 그대로 쓴다.
 * 금액·주문번호는 **서버가 만든 값을 그대로** 넘긴다. 프론트에서 만들면 위조를 승인하게 된다.
 */
const SDK_URL = 'https://js.tosspayments.com/v2/standard'

export const tossClientKey = import.meta.env.VITE_TOSS_CLIENT_KEY as string | undefined
export const isTossConfigured = Boolean(tossClientKey)

type RequestPayment = (v: {
  method: 'CARD'
  amount: { value: number; currency: 'KRW' }
  orderId: string
  orderName: string
  successUrl: string
  failUrl: string
}) => Promise<void>

type Payment = { requestPayment: RequestPayment }
type Factory = (key: string) => { payment(v: { customerKey: string }): Payment }

let loading: Promise<Factory> | null = null

const loadSdk = () => {
  loading ??= new Promise<Factory>((resolve, reject) => {
    const done = () => {
      const factory = (window as unknown as { TossPayments?: Factory }).TossPayments
      factory ? resolve(factory) : reject(new Error('토스 SDK 를 불러오지 못했어요'))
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

/**
 * 비회원 결제용 customerKey. 22자 이상이어야 하고 "충분히 무작위적인 고유 값" 이어야 한다.
 * 결제마다 새로 만든다 — 우리는 빌링키를 쓰지 않아 고객을 이어 볼 이유가 없다.
 */
const customerKey = () => crypto.randomUUID().replace(/-/g, '') + '-guest'

/**
 * 결제창을 띄운다. 끝나면 토스가 successUrl·failUrl 로 돌려보낸다.
 * successUrl 에는 `paymentKey`·`orderId`·`amount` 가 붙는다.
 *
 * 우리 식별자를 실을 때는 **`orderId` 가 아닌 이름**을 쓴다 —
 * 토스가 자기 주문번호를 같은 이름으로 덧붙여 겹친다.
 */
export const requestTossPayment = async (v: {
  amount: number
  orderId: string
  orderName: string
  successUrl: string
  failUrl: string
}) => {
  if (!tossClientKey) throw new Error('VITE_TOSS_CLIENT_KEY 가 없어요')
  const TossPayments = await loadSdk()
  const payment = TossPayments(tossClientKey).payment({ customerKey: customerKey() })
  await payment.requestPayment({
    method: 'CARD',
    amount: { value: v.amount, currency: 'KRW' },
    orderId: v.orderId,
    orderName: v.orderName,
    successUrl: v.successUrl,
    failUrl: v.failUrl,
  })
}
