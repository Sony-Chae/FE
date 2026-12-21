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

const tossClientKey = import.meta.env.VITE_TOSS_CLIENT_KEY as string | undefined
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
 * 결제창을 띄우지 못했거나 사용자가 닫았다 (토스 SDK 가 던진 오류). message 는 화면에 그대로 보여 줄 문장이다.
 * 서버 오류(axios)와 구분하려고 따로 둔다 — 화면은 이 오류면 토스트만 띄우고 다시 누르게 한다
 */
export class TossWindowError extends Error {
  /** 토스 SDK 의 오류 코드 (없으면 빈 문자열) */
  readonly code: string
  constructor(code: string, message: string) {
    super(message)
    this.name = 'TossWindowError'
    this.code = code
  }
}

/** 토스 SDK 오류 → 사용자에게 보일 문장. 키 종류가 안 맞는 경우(배포 설정 오류)는 따로 말한다 */
const windowError = (e: unknown) => {
  const code = typeof e === 'object' && e !== null && 'code' in e ? String((e as { code: unknown }).code) : ''
  if (code === 'USER_CANCEL') return new TossWindowError(code, '결제창을 닫았어요. 결제는 되지 않았어요.')
  if (code === 'NOT_SUPPORTED_WIDGET_KEY' || code.includes('KEY')) {
    return new TossWindowError(code, '결제창을 띄우지 못했어요. 결제 설정(토스 키)에 문제가 있어요.')
  }
  return new TossWindowError(code, '결제창을 띄우지 못했어요. 잠시 후 다시 시도해 주세요.')
}

/**
 * 결제창을 띄운다. 끝나면 토스가 successUrl·failUrl 로 돌려보낸다.
 * 못 띄웠거나 사용자가 닫으면 {@link TossWindowError} 를 던진다.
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
  try {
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
  } catch (e) {
    throw windowError(e)
  }
}
