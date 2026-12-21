import { onBeforeUnmount, ref } from 'vue'

/**
 * 말로 입력하기 (브라우저 음성 인식, Web Speech API). 한국어로 듣고, 듣는 동안 지금까지 알아들은 문장을 onText 로 계속 알려 준다.
 * 말을 멈추면 스스로 끝난다. 서버·LLM 을 쓰지 않는다 — 음성은 브라우저가 자기 음성 인식 서비스로 보내 글자로 바꾼다.
 * 지원하지 않는 브라우저(파이어폭스 등)에서는 supported 가 false 다. HTTPS(또는 localhost)와 마이크 허용이 필요하다.
 */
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
    try {
      recognition.start()
      listening.value = true
    } catch {
      listening.value = false
    }
  }
  const stop = () => recognition?.stop()
  const toggle = () => (listening.value ? stop() : start())

  onBeforeUnmount(() => recognition?.abort())

  return { supported, listening, toggle, stop }
}
