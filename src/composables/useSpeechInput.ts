import { onBeforeUnmount, ref } from 'vue'

/**
 * 말로 입력하기 (브라우저 음성 인식, Web Speech API). 한국어로 듣고, 듣는 동안 지금까지 알아들은 문장을 onText 로 계속 알려 준다.
 * 말을 멈추면 스스로 끝난다. 서버·LLM 을 쓰지 않는다 — 음성은 브라우저가 자기 음성 인식 서비스로 보내 글자로 바꾼다.
 * 지원하지 않는 브라우저(파이어폭스 등)에서는 supported 가 false 다. HTTPS(또는 localhost)와 마이크 허용이 필요하다.
 *
 * 마이크 허용은 브라우저 창에서만 받을 수 있다. permission() 으로 지금 상태를 물어, 아직 묻지 않았으면('prompt')
 * 화면이 먼저 이유를 안내하고 start() 를 부른다 — 그때 브라우저 창이 뜬다. 차단('denied')이면 다시 물을 수 없어
 * 브라우저 설정에서 바꾸라고 안내한다. 상태를 알려 주지 않는 브라우저는 이 기기에서 한 번 들은 적이 있는지로 가른다.
 */
export type MicPermission = 'granted' | 'prompt' | 'denied'
const HEARD_KEY = 'chaesony:mic-heard'

interface RecognitionResult {
  0: { transcript: string }
}
interface Recognition {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((e: { results: ArrayLike<RecognitionResult> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  onstart: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
type RecognitionCtor = new () => Recognition

const ERRORS: Record<string, string> = {
  'not-allowed': '마이크를 쓸 수 없어요. 브라우저에서 마이크를 허용해 주세요.',
  'service-not-allowed': '마이크를 쓸 수 없어요. 브라우저에서 마이크를 허용해 주세요.',
  'audio-capture': '마이크를 찾지 못했어요.',
  network: '음성을 글자로 바꾸지 못했어요. 인터넷 연결을 확인해 주세요.',
}

export const useSpeechInput = (onText: (text: string) => void, onError: (message: string) => void) => {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition
  const supported = Boolean(Ctor)
  const listening = ref(false)
  let recognition: Recognition | null = null

  const start = () => {
    if (!Ctor || listening.value) return
    recognition = new Ctor()
    recognition.lang = 'ko-KR'
    recognition.interimResults = true
    recognition.continuous = false
    recognition.onresult = (e) => onText(Array.from(e.results, (r) => r[0].transcript).join(''))
    recognition.onerror = (e) => {
      // 말이 없어 끝났거나 직접 멈춘 것은 오류로 알리지 않는다
      if (e.error !== 'no-speech' && e.error !== 'aborted') onError(ERRORS[e.error] ?? '음성을 알아듣지 못했어요. 다시 말해 주세요.')
    }
    recognition.onend = () => (listening.value = false)
    // 실제로 듣기 시작했다 = 마이크가 허용됐다. 상태를 못 알려 주는 브라우저에서 다음부터 안내를 건너뛰는 근거
    recognition.onstart = () => {
      try {
        localStorage.setItem(HEARD_KEY, '1')
      } catch {
        // 저장을 막아 둔 브라우저: 다음에도 안내를 보여 줄 뿐이다
      }
    }
    try {
      recognition.start()
      listening.value = true
    } catch {
      listening.value = false
    }
  }
  const stop = () => recognition?.stop()
  const toggle = () => (listening.value ? stop() : start())

  /** 지금 마이크 허용 상태. 물어볼 수 없는 브라우저는 들은 적이 있으면 granted, 없으면 prompt 로 본다 */
  const permission = async (): Promise<MicPermission> => {
    try {
      const status = await navigator.permissions.query({ name: 'microphone' as PermissionName })
      return status.state
    } catch {
      try {
        return localStorage.getItem(HEARD_KEY) ? 'granted' : 'prompt'
      } catch {
        return 'prompt'
      }
    }
  }

  onBeforeUnmount(() => recognition?.abort())

  return { supported, listening, toggle, start, stop, permission }
}
