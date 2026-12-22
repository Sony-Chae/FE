<script setup lang="ts">
/**
 * AI 장보기 (채소니) — B안: 대화 + 장바구니 시트 (2026-12-20, docs ai-cart-plan.md 2절).
 * 대화에는 요약 답만 쌓고, 장바구니는 시트 한 곳에서만 그린다. 하단은 "AI 장바구니 보기 · N개 · 금액 ›" + 입력창 (장바구니를 여는 곳은 여기 하나, 말풍선마다 버튼을 두지 않는다).
 * 첫 장바구니는 화면 전체를 덮는 로딩(ProgressOverlay)으로 기다리고, 끝나면 요약 답 + 시트가 한 번 열린다.
 * /ai-cart?draftId= 로 들어오면 그 초안을 다시 그린다 (알림 AI_CART_DRAFT_READY·FAILED, 내역에서 이어 하기).
 * &sheet=cart 면 시트를 연 채로 그린다 (상품 상세에서 돌아왔을 때). 대화는 초안마다 sessionStorage 에 둔다.
 *
 * 대화로 고치기(대화 API)는 아직 없다: 장바구니가 있을 때 입력하면 "시트에서 ↻·✕로 바꿔 주세요"라고만 답한다.
 *
 * API
 * - (AI 장보기) POST /api/ai-cart/drafts, GET·PATCH /api/ai-cart/drafts/{draftId}, POST /api/ai-cart/drafts/{draftId}/commit
 *   PATCH 응답의 removedItems(빠진 상품·이유)·addedProductIds 로 바꾸기 답을 만든다
 * - (AI 장보기) 후보 화면: 재료 상품은 GET /api/ai-cart/menu-ingredients/{id}/candidates (cursor 로 더 보기),
 *   완제품·묶음은 GET /api/ai-cart/substitutes?menu=
 * - (알레르기) GET /api/allergens, PUT /api/users/me/allergens ("내 정보에도 저장"일 때만)
 * - (다이어트 중) PUT /api/users/me/diet ("내 정보에도 저장"일 때만). 스위치를 누르면 바로 바꾸지 않고 어디에 저장할지 먼저 묻는다
 * - (주문) POST /api/orders — [바로 결제하기] (담은 장바구니 행), [결제하기] → "이 상품들로 주문할까요?" (장바구니를 거치지 않고 초안 상품으로)
 *   → [주문서 바로가기] 또는 [결제 바로 진행하기] = GET /api/wallet → POST /api/orders/{id}/payments (WALLET). 잔액 부족이면 [충전하기] → POST /api/wallet/charges + 토스 결제창
 *
 * 실패
 * - 409 AICART409-DRAFT_VERSION: 다시 조회해 그리고 "다시 눌러 주세요"
 * - 409 AICART409-CART_CONFLICT: 겹치는 상품 시트 → [더해서 담기 ADD] [초안 수량으로 바꾸기 REPLACE]
 * - 그 밖의 코드는 서버 문구를 그대로 보여 준다 (422 NO_MENU 등)
 */
import SheetHeader from '@/components/composite/SheetHeader.vue'
import BaseFieldset from '@/components/base/BaseFieldset.vue'
import BaseList from '@/components/base/BaseList.vue'
import OrderItemRow from '@/components/composite/OrderItemRow.vue'
import WalletPanel from '@/components/composite/WalletPanel.vue'
import BaseText from '@/components/base/BaseText.vue'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import ShoppingAgent from '@/components/composite/ShoppingAgent.vue'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomCTA from '@/components/layout/BottomCTA.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseIcon from '@/components/base/BaseIcon.vue'
import BaseSwitch from '@/components/base/BaseSwitch.vue'
import SettingRow from '@/components/base/SettingRow.vue'
import BaseChip from '@/components/base/BaseChip.vue'
import ChatBubble from '@/components/base/ChatBubble.vue'
import AgentAvatar from '@/components/composite/AgentAvatar.vue'
import ChatInput from '@/components/base/ChatInput.vue'
import OptionCard from '@/components/base/OptionCard.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import type { ProcessStep } from '@/components/composite/ProcessSteps.vue'
import ProgressOverlay from '@/components/composite/ProgressOverlay.vue'
import BottomSheet from '@/components/composite/BottomSheet.vue'
import DraftMenuSection from '@/components/composite/DraftMenuSection.vue'
import DraftItemRow from '@/components/composite/DraftItemRow.vue'
import DraftAlternativeOption from '@/components/composite/DraftAlternativeOption.vue'
import DraftTotalButton from '@/components/composite/DraftTotalButton.vue'
import AllergenPicker from '@/components/composite/AllergenPicker.vue'
import {
  commitDraft,
  copyDraft,
  createDraft,
  fetchAllergens,
  fetchDraft,
  fetchIngredientCandidates,
  fetchSubstitutes,
  checkCartAllergies,
  fetchMyAllergens,
  saveMyAllergens,
  saveMyDiet,
  sendChatMessage,
  updateDraft,
} from '@/api/aiCart'
import { createOrder } from '@/api/orders'
import { isPendingResult, toApiError } from '@/api/http'
import { startPayment } from '@/api/payments'
import { chargeWithToss, fetchWallet } from '@/api/wallet'
import { chargeFor } from '@/utils/charge'
import { useCartStore } from '@/stores/cart'
import CartCheckPicker from '@/components/composite/CartCheckPicker.vue'
import ListeningOverlay from '@/components/composite/ListeningOverlay.vue'
import { useNotificationStore } from '@/stores/notifications'
import { rememberAiCartDraft, rememberCartItems, rememberWalletOnly } from '@/utils/orderCartItems'
import {
  allItems,
  CANDIDATE_SORT_FIRST_DESC,
  CANDIDATE_SORT_NAME,
  candidateSortLabel,
  candidateAlternative,
  changeReply,
  draftTotal,
  chatActionLines,
  cartCheckText,
  chatPaymentText,
  chatQuestion,
  firstReply,
  AI_CART_CHAT_KEY,
  josa,
  reasonIcon,
  rebuiltReply,
  pivotSlot,
  reasonNotices,
  slotNames,
  sortAlternatives,
  substituteAlternative,
  swapPreview,
  type CandidateSort,
  type CandidateSortKey,
  type SwapPreview,
} from '@/utils/aiCartDraft'
import { won } from '@/utils/format'
import type {
  AllergenResponse,
  CartItem,
  CartResponse,
  ChatActionResult,
  DraftAlternative,
  DraftChange,
  DraftItemResponse,
  DraftMenuResponse,
  DraftReadyMeal,
  DraftResponse,
  OrderItem,
} from '@/types/domain'

const route = useRoute()
const router = useRouter()
const cart = useCartStore()
const notifications = useNotificationStore()

/** 대화가 맡지 않는 말의 답. 보통은 서버의 answer 가 대신하고, 답하기가 실패했을 때만 쓴다 */
const CHAT_GUIDE =
  '대화로는 재료 빼기·넣기(목록에 없는 재료도 찾아 담아요), 집에 있는 재료 알려 주기, 알레르기 추가, 다른 상품 보기, 묶음 상품 재료별로 보기, 완제품으로·직접 요리로·처음 추천으로 바꾸기, ' +
  '다른 요리 꾸리기, 결제를 할 수 있어요. 인분·예산 맞추기는 아직 못 해요.'

/* ---------- 대화 ---------- */

interface ChatMessage {
  id: number
  role: 'user' | 'assistant'
  text: string
  /** 검사할 장바구니 상품 고르기 목록을 답 아래에 보인다 (검사하면 접는다) */
  pick?: boolean
  /** 대화 안의 확인 버튼 (누르면 사라진다) */
  actions?: ChatAction[]
}

/** 대화 안의 확인 버튼: 물어본 변경 적용 (서버가 준 변경 그대로 PATCH), 새 대화로 다른 요리 */
type ChatAction =
  | { kind: 'KEEP'; label: string }
  | { kind: 'APPLY'; label: string; changes: DraftChange[]; results: ChatActionResult[] }
  | { kind: 'NEW_MENU'; label: string; menus: string[] }
  | { kind: 'PAY'; label: string }
  | { kind: 'PICK_ALLERGY'; label: string }
  | { kind: 'CHECK'; label: string }
  | { kind: 'REMOVE_CART'; label: string; cartItemIds: number[]; names: string[] }

/** 말로 입력하는 중 (마이크가 켜져 있다) */
const listening = ref(false)
const chatInput = ref<{ stopVoice: () => void; startVoice: () => void } | null>(null)
/** 마이크 허용 안내 시트. prompt=처음(안내 뒤 브라우저 허용 창), denied=차단됨(브라우저 설정에서 바꿔야 한다) */
const micAsk = ref<'prompt' | 'denied'>('prompt')
const micAskOpen = ref(false)
const askMic = (state: 'prompt' | 'denied') => {
  micAsk.value = state
  micAskOpen.value = true
}
/** 허용 버튼을 누른 그 자리에서 듣기를 시작해야 브라우저가 허용 창을 띄운다 */
const allowMic = () => {
  micAskOpen.value = false
  chatInput.value?.startVoice()
}

const messages = ref<ChatMessage[]>([])
let messageSeq = 0
const say = (role: ChatMessage['role'], text: string, extra: Partial<ChatMessage> = {}) => {
  messages.value.push({ id: ++messageSeq, role, text, ...extra })
}

/**
 * 지금 대화 하나를 브라우저에 둔다 — 다른 화면에 갔다 와도, 탭을 닫아도 [새 대화] 전까지 이어진다.
 * 대화 내용은 서버에 저장하지 않는다 (내역에는 장바구니만 남는다). 로그아웃하면 auth 스토어가 지운다
 */
interface SavedChat {
  /** 이 대화의 초안 (요리를 말하기 전이면 null) */
  draftId: number | null
  /** 예전 저장분에만 true 가 있다 (담으면 초안을 더 조회할 수 없던 때). 지금은 늘 false */
  committed: boolean
  messages: ChatMessage[]
}
const readSavedChat = (): SavedChat | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(AI_CART_CHAT_KEY) ?? 'null') as SavedChat | null
    return saved?.messages?.length ? saved : null
  } catch {
    return null
  }
}
const restoreMessages = (saved: SavedChat) => {
  messages.value = saved.messages
  messageSeq = Math.max(...saved.messages.map((m) => m.id))
}
/** 이 초안의 대화가 저장돼 있으면 되살린다 */
const restoreChat = (draftId: number) => {
  const saved = readSavedChat()
  if (saved?.draftId !== draftId) return false
  restoreMessages(saved)
  return true
}

/* ---------- 초안 ---------- */

const input = ref('')
const draft = ref<DraftResponse | null>(null)
/** 마지막으로 보낸 요리 문장 (로딩 문구·다시 요청에 쓴다) */
const request = ref('')
/** 만들기 응답에만 오는 값 */
const suggestedAllergenIds = ref<number[]>([])
const unsupportedAllergies = ref<string[]>([])
/** 첫 요약 답을 이미 한 초안 */
const announcedDraftId = ref<number | null>(null)

const creating = ref(false)
const busy = ref(false)
const actionError = ref('')

const menuNames = computed(() => draft.value?.menus.map((m) => m.menuName).join(' · ') ?? '')
const total = computed(() => (draft.value ? draftTotal(draft.value) : { count: 0, amount: 0 }))
const reasons = computed(() => (draft.value ? reasonNotices(draft.value) : []))
/** 보고 고칠 수 있는 장바구니: 작성 중이거나 담은 뒤 (담은 뒤에도 고치고 다시 담을 수 있다, 2026-12-21) */
const editable = (status: DraftResponse['status'] | undefined) => status === 'DRAFTING' || status === 'COMMITTED'
const drafting = computed(() => editable(draft.value?.status))

const saveChat = () => {
  if (!messages.value.length) {
    localStorage.removeItem(AI_CART_CHAT_KEY)
    return
  }
  const saved: SavedChat = { draftId: draft.value?.draftId ?? null, committed: false, messages: messages.value }
  localStorage.setItem(AI_CART_CHAT_KEY, JSON.stringify(saved))
}
watch([messages, () => draft.value?.draftId], saveChat, { deep: true })

/** 주소에 초안이 없이 들어오면 (하단 탭 등) 저장해 둔 대화를 연다. 담은 장바구니도 이어서 고칠 수 있다 */
onMounted(() => {
  if (route.query.draftId) return
  const saved = readSavedChat()
  if (!saved) return
  if (saved.draftId !== null) {
    router.replace({ query: { draftId: saved.draftId } })
    return
  }
  restoreMessages(saved)
})

/* ---------- 전체 화면 로딩 ---------- */

/** 응답은 한 번에 오므로 단계는 기다린 시간으로만 넘긴다 (문장 해석은 보통 1초 안쪽) */
const progressStep = ref(0)
let progressTimer: ReturnType<typeof setTimeout> | undefined
/**
 * 처음 보는 메뉴 준비 중. 서버는 단계를 알려 주지 않으므로 기다린 시간으로 넘기고,
 * 마지막 단계는 알림(AI_CART_DRAFT_READY)이 올 때까지 진행 중으로 남긴다.
 */
const PREPARING_STEP_AT = [0, 5_000, 12_000]
const preparingStep = ref(0)
let preparingTimers: ReturnType<typeof setTimeout>[] = []

const overlay = computed<{ message: string; steps: ProcessStep[]; leavable: boolean } | null>(() => {
  if (creating.value) {
    return {
      message: `채소니가 ${request.value} 장바구니를 꾸리고 있어요.`,
      steps: [
        { label: '요청 읽기', state: progressStep.value === 0 ? 'active' : 'done' },
        { label: '재료 정리하고 상품 찾기', state: progressStep.value === 0 ? 'pending' : 'active' },
      ],
      leavable: false,
    }
  }
  if (draft.value?.status === 'PREPARING') {
    return {
      message: `채소니가 열심히 ${menuNames.value} 재료를 찾고 있어요. 조금만 기다려 주세요. 완료되면 알림 보내 드릴게요.`,
      steps: [`${menuNames.value} 재료 정리`, '재료마다 상품 찾기', '요리에 맞는 상품인지 확인'].map((label, i) => ({
        label,
        state: i < preparingStep.value ? 'done' : i === preparingStep.value ? 'active' : 'pending',
      })),
      leavable: true,
    }
  }
  return null
})

const stopPreparing = () => {
  preparingTimers.forEach(clearTimeout)
  preparingTimers = []
}
watch(
  () => draft.value?.status === 'PREPARING',
  (preparing) => {
    stopPreparing()
    preparingStep.value = 0
    if (preparing) preparingTimers = PREPARING_STEP_AT.slice(1).map((at, i) => setTimeout(() => (preparingStep.value = i + 1), at))
  },
)
onBeforeUnmount(() => {
  clearTimeout(progressTimer)
  stopPreparing()
})

/* ---------- 알레르기 이름 ---------- */

const allergens = ref<AllergenResponse[]>([])
const allergenNames = computed(() => {
  const names = new Map(allergens.value.map((a) => [a.id, a.name]))
  return draft.value?.allergenIds.map((id) => names.get(id) ?? `#${id}`) ?? []
})
const loadAllergens = async () => {
  if (allergens.value.length) return
  try {
    allergens.value = (await fetchAllergens()).allergens
  } catch {
    // 이름을 못 받아도 초안은 그린다 (id 로 표시)
  }
}

/* ---------- 장바구니 시트 (장바구니 · 후보 · 알레르기 화면을 한 시트에서 넘긴다) ---------- */

type SheetView = 'cart' | 'candidates' | 'split' | 'confirm' | 'allergy' | 'diet' | 'readyMeals'
const sheetOpen = ref(false)
const sheetView = ref<SheetView>('cart')
/** 버튼으로 고친 뒤 장바구니 맨 위에 보이는 한 줄 (대화 기록에도 같은 문장을 남긴다) */
const cartNotice = ref('')
const openCart = () => {
  sheetView.value = 'cart'
  actionError.value = ''
  cartNotice.value = ''
  sheetOpen.value = true
}
/** 시트가 열려 있는지를 주소에 남긴다 — 상품 상세에서 뒤로 오면 다시 연다 */
watch(sheetOpen, (open) => {
  // 담기·새 대화는 주소를 직접 비운다 (여기서 다시 쓰면 그 이동을 덮는다)
  if (!draft.value) return
  const query = { ...route.query }
  if (open) query.sheet = 'cart'
  else delete query.sheet
  if (query.sheet !== route.query.sheet) router.replace({ query })
})

/* ---------- 초안 그리기 ---------- */

const isCode = (e: unknown, code: string) => toApiError(e).code === code

/** 작성 중이 된 초안은 한 번만 요약해 말한다. 시트는 열지 않는다 — 하단 [AI 장바구니 보기]로 연다 */
const announce = (next: DraftResponse) => {
  if (!editable(next.status) || announcedDraftId.value === next.draftId) return
  announcedDraftId.value = next.draftId
  say('assistant', firstReply(next, won))
}

const show = (next: DraftResponse) => {
  draft.value = next
  if (next.allergenIds.length) loadAllergens()
  if (next.status === 'FAILED' && announcedDraftId.value !== next.draftId) {
    announcedDraftId.value = next.draftId
    say('assistant', '장바구니를 준비하지 못했어요. 같은 요리로 다시 요청해 주세요.')
  }
  announce(next)
}

/** 초안 다시 받기. 담았거나 없는 초안(404)이면 처음 화면으로 */
const reload = async (draftId: number) => {
  try {
    show(await fetchDraft(draftId))
  } catch (e) {
    draft.value = null
    say('assistant', axios.isAxiosError(e) && e.response?.status === 404 ? '이미 담았거나 없는 장바구니예요. 새로 요청해 주세요.' : toApiError(e).message)
    router.replace({ query: {} })
  }
}

watch(
  () => route.query.draftId,
  async (id) => {
    const draftId = Number(id)
    if (!id || !Number.isInteger(draftId) || draftId === draft.value?.draftId) return
    // 이어 하는 대화가 있으면 요약을 다시 하지 않는다
    if (restoreChat(draftId)) announcedDraftId.value = draftId
    const reopen = route.query.sheet === 'cart'
    await reload(draftId)
    if (reopen && drafting.value) openCart()
  },
  { immediate: true },
)

/** 준비 중인 초안이 끝났다는 알림이 오면 다시 그린다 */
watch(
  () => notifications.latest,
  (n) => {
    if (!n || !draft.value || n.targetId !== draft.value.draftId) return
    if (n.type === 'AI_CART_DRAFT_READY' || n.type === 'AI_CART_DRAFT_FAILED') reload(draft.value.draftId)
  },
)

const create = async (text: string) => {
  request.value = text
  committedCart.value = null
  creating.value = true
  progressStep.value = 0
  progressTimer = setTimeout(() => (progressStep.value = 1), 1000)
  try {
    const created = await createDraft(text)
    suggestedAllergenIds.value = created.suggestedAllergenIds
    unsupportedAllergies.value = created.unsupportedAllergies
    draft.value = created.draft
    router.replace({ query: { draftId: created.draft.draftId } })
    show(created.draft)
  } catch (e) {
    say('assistant', toApiError(e).message)
  } finally {
    clearTimeout(progressTimer)
    creating.value = false
  }
}

/** 입력창 보내기. 장바구니가 있으면 대화로 고치기, 없으면 새 장바구니 */
/* ---------- 결제한 장바구니: 바꿀 수 없다. 바꾸려 하면 같은 상품으로 새 장바구니를 꾸릴지 묻는다 ---------- */

const paidOrderId = computed(() => draft.value?.paidOrderId ?? null)
const paidAskOpen = ref(false)
const paidAskError = ref('')
const copying = ref(false)
/** 결제한 장바구니면 안내 시트를 띄우고 true (부른 쪽은 하려던 일을 멈춘다) */
const guardPaid = () => {
  if (!paidOrderId.value) return false
  paidAskError.value = ''
  paidAskOpen.value = true
  return true
}
/** [예]: 서버가 같은 내용으로 새 초안을 만든다 (LLM 없음). 그 초안으로 갈아탄다 */
const copyPaidDraft = async () => {
  const current = draft.value
  if (!current) return
  copying.value = true
  paidAskError.value = ''
  try {
    const copy = await copyDraft(current.draftId)
    paidAskOpen.value = false
    committedCart.value = null
    draft.value = copy
    router.replace({ query: { draftId: copy.draftId, ...(sheetOpen.value ? { sheet: 'cart' } : {}) } })
    show(copy)
    cartNotice.value = '결제한 장바구니와 같은 상품으로 새 장바구니를 꾸렸어요. 여기서 바꿀 수 있어요.'
    say('assistant', cartNotice.value)
  } catch (e) {
    paidAskError.value = toApiError(e).message
  } finally {
    copying.value = false
  }
}

const send = (text: string) => {
  if (drafting.value && guardPaid()) return
  say('user', text)
  if (drafting.value) chat(text)
  else if (!draft.value) create(text)
}

/* ---------- 대화로 고치기 (장바구니 전체를 바꾸는 요청만. 답은 대화창에 그대로) ---------- */

const chatting = ref(false)

/** 다른 상품 보기: 그 칸을 덮는 상품의 후보를 시트에서 연다 */
const openAlternatives = (slotId: number, ingredient: string) => {
  const current = draft.value
  const menu = current?.menus.find((m) => m.items.some((i) => i.slotIds.includes(slotId)))
  const item = menu?.items.find((i) => i.slotIds.includes(slotId))
  if (!menu || !item) {
    say('assistant', `${josa(ingredient, '은는')} 지금 담겨 있지 않아요. 장바구니의 빠진 재료에서 다시 넣을 수 있어요.`)
    return
  }
  say('assistant', `${josa(item.name, '을를')} 바꿀 다른 상품을 보여 드릴게요.`)
  sheetOpen.value = true
  openCandidates(menu, item)
}

/** 재료별로 보기: 그 칸을 덮는 묶음 상품이면 후보 화면을 거쳐 [재료별로 보기] 를 연다 */
const openBySlot = async (slotId: number, ingredient: string) => {
  const menu = draft.value?.menus.find((m) => m.items.some((i) => i.slotIds.includes(slotId)))
  const item = menu?.items.find((i) => i.slotIds.includes(slotId))
  if (!menu || !item) {
    say('assistant', `${josa(ingredient, '은는')} 지금 담겨 있지 않아요.`)
    return
  }
  if (item.kind === 'READY_MEAL') {
    say('assistant', '완제품은 재료별로 나눌 수 없어요. 장바구니에서 ✕로 뺄 수 있어요.')
    return
  }
  if (item.kind !== 'PARTIAL') {
    say('assistant', `${josa(item.name, '은는')} 이미 ${ingredient}만 담은 상품이에요. 다른 상품은 ↻로 볼 수 있어요.`)
    return
  }
  say('assistant', `${josa(item.name, '이가')} 맡은 재료를 하나씩 따로 고를 수 있게 보여 드릴게요.`)
  sheetOpen.value = true
  await openCandidates(menu, item, true)
}

/** 대화 한 마디: 서버가 고른 동작 결과로 답을 만든다. 물어볼 게 있으면 확인 버튼을 단다 (시트는 다른 상품 보기만 연다) */
const chat = async (text: string) => {
  const before = draft.value
  if (!before) return
  chatting.value = true
  busy.value = true
  try {
    const result = await sendChatMessage(before.draftId, before.version, text)
    // 질문·잡담·할 수 없는 요청: LLM 이 장바구니를 조회해 쓴 답 (장바구니는 그대로)
    if (result.answer) {
      say('assistant', result.answer)
      return
    }
    if (result.draft) show(result.draft)
    const lines = chatActionLines(result.actions, before, result.draft)
    const alternatives = result.actions.find((a) => a.type === 'ALTERNATIVES' && a.slotId !== null)
    const newMenu = result.actions.find((a) => a.type === 'NEW_MENU')
    // "완제품으로 해줘": 바꾸지 않고 완제품 목록을 연다 (고르면 재료와 따로 더 담긴다)
    const readyMealMenuOf = result.actions.some((a) => a.type === 'READY_MEAL') ? before.menus.find((m) => m.readyMeals.length) : undefined
    const byIngredient = result.actions.find((a) => a.type === 'BY_INGREDIENT' && a.slotId !== null)
    if (result.pendingChanges.length) {
      say('assistant', [...lines, chatQuestion(result.actions, result.pinnedCount)].join('\n'), {
        actions: [
          { kind: 'KEEP', label: '유지' },
          { kind: 'APPLY', label: '바꾸기', changes: result.pendingChanges, results: result.actions },
        ],
      })
    } else if (result.draft) {
      say('assistant', rebuiltReply(lines.join('\n'), result.draft, won))
    } else if (lines.length) {
      say('assistant', lines.join('\n'))
    } else if (!alternatives && !newMenu && !byIngredient && !result.payment) {
      say('assistant', CHAT_GUIDE)
    }
    if (alternatives?.slotId != null) openAlternatives(alternatives.slotId, alternatives.targets[0] ?? '')
    else if (byIngredient?.slotId != null) openBySlot(byIngredient.slotId, byIngredient.targets[0] ?? '')
    else if (readyMealMenuOf) {
      sheetOpen.value = true
      openReadyMeals(readyMealMenuOf)
    }
    if (result.payment) {
      say('assistant', chatPaymentText(result.payment, won), {
        actions: [
          { kind: 'KEEP', label: '그만두기' },
          { kind: 'PAY', label: '결제하기' },
        ],
      })
    }
    if (newMenu) {
      const menus = newMenu.targets.join('·')
      say('assistant', `${josa(menus, '은는')} 새 대화에서 꾸릴 수 있어요. 지금 장바구니는 내역에 남고, 대화 내용은 지워져요. 새 대화로 꾸릴까요?`, {
        actions: [
          { kind: 'KEEP', label: '이대로 있기' },
          { kind: 'NEW_MENU', label: `새 대화로 ${menus}`, menus: newMenu.targets },
        ],
      })
    }
  } catch (e) {
    if (isCode(e, 'AICART409-DRAFT_VERSION')) await reload(before.draftId)
    say('assistant', toApiError(e).message)
  } finally {
    chatting.value = false
    busy.value = false
  }
}

/** 대화 안의 확인 버튼. 누른 버튼 줄은 지운다 (LLM 을 다시 부르지 않는다) */
const runAction = async (message: ChatMessage, action: ChatAction) => {
  // 알레르기 고르기는 시트를 닫고 다시 누를 수 있게 버튼을 남긴다
  if (action.kind === 'PICK_ALLERGY') return openCheckAllergy(message)
  // 빼기는 먼저 확인한다. 버튼은 뺀 뒤에 지운다
  if (action.kind === 'REMOVE_CART') {
    removeAsk.value = { message, cartItemIds: action.cartItemIds, names: action.names }
    return
  }
  message.actions = undefined
  say('user', action.label)
  if (action.kind === 'CHECK') return runCheck(pendingCheckIds, chatAllergenIds.value ?? undefined)
  if (action.kind === 'KEEP') {
    say('assistant', '지금 장바구니를 그대로 둘게요.')
    return
  }
  if (action.kind === 'PAY') {
    commitAndPay()
    return
  }
  if (action.kind === 'NEW_MENU') {
    startOver()
    say('user', action.menus.join(', '))
    create(action.menus.join(', '))
    return
  }
  const before = draft.value
  if (!before || action.kind !== 'APPLY') return
  busy.value = true
  try {
    const after = await updateDraft(before.draftId, before.version, action.changes)
    show(after)
    const applied = action.results.map((r) => (r.status === 'PROPOSED' ? { ...r, status: 'APPLIED' as const } : r))
    say('assistant', rebuiltReply(chatActionLines(applied, before, after).join('\n'), after, won))
  } catch (e) {
    if (isCode(e, 'AICART409-DRAFT_VERSION')) await reload(before.draftId)
    say('assistant', toApiError(e).message)
  } finally {
    busy.value = false
  }
}

/**
 * [내 장바구니 검사하기]: 실제 장바구니를 저장한 알레르기로 판정해 채소니가 알려 준다 (LLM 없음).
 * 저장한 알레르기가 없으면 먼저 고르게 하고(내 정보에 저장), 바꾸기는 장바구니 화면에서 한다
 */
const checking = ref(false)
/** 알레르기를 정한 뒤 검사할 상품 (없으면 전부) */
let pendingCheckIds: number[] | undefined
/** 내 정보에 저장된 알레르기 (검사 전에 읽는다) */
const savedAllergenIds = ref<number[]>([])
/** "이 대화에만" 으로 고른 알레르기. 새 대화 전까지 다음 검사도 이걸로 묻는다 */
const chatAllergenIds = ref<number[] | null>(null)
const sameIds = (a: number[], b: number[]) => a.length === b.length && a.every((id) => b.includes(id))
const allergenNamesOf = (ids: number[]) => {
  const names = new Map(allergens.value.map((a) => [a.id, a.name]))
  return ids.map((id) => names.get(id) ?? `#${id}`).join('·')
}
const checkCart = async () => {
  say('user', '내 장바구니 검사하기')
  checking.value = true
  try {
    await cart.load()
    if (!cart.items.length) say('assistant', '장바구니가 비어 있어요. 요리 이름을 알려 주시면 장바구니를 꾸려 드려요.')
    else say('assistant', `장바구니에 ${cart.items.length}개가 있어요. 검사할 상품을 골라 주세요.`, { pick: true })
  } finally {
    checking.value = false
  }
}

/** 검사 전에 기준을 묻는다: 내 정보(또는 이 대화에서 고른) 알레르기로 할지, 다른 알레르기를 고를지 */
const askCheckAllergy = async (cartItemIds?: number[]) => {
  pendingCheckIds = cartItemIds
  checking.value = true
  try {
    await loadAllergens()
    savedAllergenIds.value = (await fetchMyAllergens()).allergens.map((a) => a.id)
    const base = chatAllergenIds.value ?? savedAllergenIds.value
    if (!base.length) {
      say('assistant', '내 정보에 저장된 알레르기가 없어요. 검사할 알레르기를 골라 주세요.', {
        actions: [{ kind: 'PICK_ALLERGY', label: '알레르기 고르기' }],
      })
      return
    }
    const from = chatAllergenIds.value ? '이 대화에서 고른' : '내 정보에 저장된'
    say('assistant', `${from} ${allergenNamesOf(base)} 알레르기로 검사할까요?`, {
      actions: [
        { kind: 'CHECK', label: '응' },
        { kind: 'PICK_ALLERGY', label: '다른 알레르기 고르기' },
      ],
    })
  } catch (e) {
    say('assistant', toApiError(e).message)
  } finally {
    checking.value = false
  }
}

/** 고른 상품을 정한 알레르기로 검사 (allergenIds 가 없으면 내 정보). 걸린 상품마다 [빼기] 를 붙인다 */
const runCheck = async (cartItemIds?: number[], allergenIds?: number[]) => {
  checking.value = true
  try {
    const result = await checkCartAllergies(cartItemIds, allergenIds)
    if (!result.allergens.length) {
      say('assistant', '검사할 알레르기를 먼저 알려 주세요. 고른 알레르기는 내 정보에 저장돼요.', {
        actions: [{ kind: 'PICK_ALLERGY', label: '알레르기 고르기' }],
      })
    } else if (!result.items.length) {
      say('assistant', '검사할 상품이 장바구니에 없어요.')
    } else {
      const present = result.items.filter((i) => i.verdict === 'PRESENT')
      const actions: ChatAction[] = present.map((i) => ({
        kind: 'REMOVE_CART',
        label: `${i.productName} 빼기`,
        cartItemIds: [i.cartItemId],
        names: [i.productName],
      }))
      if (present.length > 1) {
        actions.push({
          kind: 'REMOVE_CART',
          label: `걸린 상품 ${present.length}개 모두 빼기`,
          cartItemIds: present.map((i) => i.cartItemId),
          names: present.map((i) => i.productName),
        })
      }
      say('assistant', cartCheckText(result) ?? '', { actions })
    }
  } catch (e) {
    say('assistant', toApiError(e).message)
  } finally {
    checking.value = false
  }
}

/** 목록에서 [검사하기]: 목록을 접고 고른 상품을 검사한다 */
const checkPicked = (message: ChatMessage, cartItemIds: number[]) => {
  message.pick = false
  const all = cartItemIds.length === cart.items.length
  say('user', all ? '전부 검사하기' : `${cartItemIds.length}개 검사하기`)
  return askCheckAllergy(all ? undefined : [...cartItemIds])
}

/** [빼기]: 한 번 확인하고 장바구니에서 지운다 */
const removeAsk = ref<{ message: ChatMessage; cartItemIds: number[]; names: string[] } | null>(null)
const removeOpen = computed({
  get: () => !!removeAsk.value,
  set: (open: boolean) => {
    if (!open) removeAsk.value = null
  },
})
const removeFromCart = async () => {
  const ask = removeAsk.value
  if (!ask) return
  removeAsk.value = null
  busy.value = true
  try {
    await cart.remove(ask.cartItemIds)
    if (cart.error) return say('assistant', cart.error)
    // 뺀 상품의 버튼은 지운다 (모두 빼기는 남은 상품이 둘 이상일 때만 남긴다)
    const gone = new Set(ask.cartItemIds)
    ask.message.actions = ask.message.actions
      ?.flatMap((a): ChatAction[] => {
        if (a.kind !== 'REMOVE_CART') return [a]
        const keep = a.cartItemIds.map((id, i) => ({ id, name: a.names[i]! })).filter((x) => !gone.has(x.id))
        if (!keep.length || (a.cartItemIds.length > 1 && keep.length < 2)) return []
        return [
          a.cartItemIds.length > 1
            ? { ...a, label: `걸린 상품 ${keep.length}개 모두 빼기`, cartItemIds: keep.map((x) => x.id), names: keep.map((x) => x.name) }
            : a,
        ]
      })
    say('assistant', `${josa(ask.names.join(', '), '을를')} 장바구니에서 뺐어요.`)
  } finally {
    busy.value = false
  }
}

/**
 * 검사할 알레르기 고르기. 지금 기준(내 정보 또는 이 대화에서 고른 것)이 미리 체크돼 있다.
 * 내 정보와 다르게 고르면 이 대화에만 쓸지 내 정보에도 저장할지 고른다 (장바구니의 알레르기 바꾸기와 같다)
 */
const checkAllergyOpen = ref(false)
const checkAllergyPicked = ref<number[]>([])
const checkAllergySaveTo = ref<'chat' | 'me'>('chat')
const checkAllergyError = ref('')
const checkAllergyChanged = computed(() => !sameIds(checkAllergyPicked.value, savedAllergenIds.value))
let checkAllergyMessage: ChatMessage | null = null
const openCheckAllergy = async (message: ChatMessage) => {
  checkAllergyMessage = message
  checkAllergyPicked.value = [...(chatAllergenIds.value ?? savedAllergenIds.value)]
  checkAllergySaveTo.value = 'chat'
  checkAllergyError.value = ''
  checkAllergyOpen.value = true
  await loadAllergens()
}
const saveAndCheck = async () => {
  checkAllergyError.value = ''
  const picked = [...checkAllergyPicked.value]
  if (checkAllergyChanged.value && checkAllergySaveTo.value === 'me') {
    try {
      await saveMyAllergens(picked)
      savedAllergenIds.value = picked
    } catch (e) {
      checkAllergyError.value = toApiError(e).message
      return
    }
  }
  // 내 정보와 같거나 내 정보에 저장했으면 이 대화만의 알레르기는 없다
  chatAllergenIds.value = sameIds(picked, savedAllergenIds.value) ? null : picked
  checkAllergyOpen.value = false
  if (checkAllergyMessage) checkAllergyMessage.actions = undefined
  say('user', `${allergenNamesOf(picked)} 알레르기로 검사하기`)
  await runCheck(pendingCheckIds, picked)
}

const retry = () => {
  const text = request.value || menuNames.value
  if (text) create(text)
}

/** [새 대화]: 장바구니는 내역에 남고 대화 내용은 지워진다는 걸 먼저 묻는다 */
const startOverOpen = ref(false)
const askStartOver = () => {
  if (messages.value.length || draft.value) startOverOpen.value = true
}

/** 새 대화: 지금 초안은 내역에 남기고 대화는 지운 뒤 처음 화면으로 */
const startOver = () => {
  startOverOpen.value = false
  chatAllergenIds.value = null
  draft.value = null
  committedCart.value = null
  messages.value = []
  request.value = ''
  suggestedAllergenIds.value = []
  unsupportedAllergies.value = []
  sheetOpen.value = false
  router.replace({ query: {} })
}

interface ApplyOptions {
  /** 후보 화면에서 고른 기준 칩 이름 ("가장 저렴") */
  criterion?: string
  /** 전후 비교보다 한 줄이 나은 경우의 답 (처음 추천으로 되돌리기 등) */
  reply?: (after: DraftResponse) => string
}

/**
 * 버튼으로 고치기 = PATCH 한 번. 시트는 닫지 않고 장바구니 화면으로 돌아가 맨 위에 바뀐 내용·이유를 한 줄로 보인다.
 * 같은 문장을 대화 기록에도 남긴다 (대화로 고친 경우는 대화창에 그대로 있다)
 */
const apply = async (changes: DraftChange[], options: ApplyOptions = {}) => {
  const before = draft.value
  if (!before || !changes.length) return false
  busy.value = true
  actionError.value = ''
  try {
    const after = await updateDraft(before.draftId, before.version, changes)
    show(after)
    const text = options.reply ? options.reply(after) : changeReply(before, after, options.criterion)
    cartNotice.value = text ?? ''
    if (text) say('assistant', text)
    sheetView.value = 'cart'
    return true
  } catch (e) {
    if (isCode(e, 'AICART409-DRAFT_VERSION')) await reload(before.draftId)
    actionError.value = toApiError(e).message
    return false
  } finally {
    busy.value = false
  }
}

const addSlot = (slotId: number) => apply([{ type: 'SET_SLOT_STATE', slotId, state: 'AUTO' }])

/* ---------- 완제품 보기: 자동으로 담지 않고, 고르면 재료와 따로 더 담는다 (2026-12-21) ---------- */
const readyMealMenuId = ref<number | null>(null)
const readyMealMenu = computed(() => draft.value?.menus.find((m) => m.draftMenuId === readyMealMenuId.value) ?? null)
/** 완제품 시트에서 고른 완제품 (다른 상품 시트처럼 하나 고르고 아래 [담기]) */
const readyMealPicked = ref<number | null>(null)
const openReadyMeals = (menu: DraftMenuResponse) => {
  readyMealMenuId.value = menu.draftMenuId
  readyMealPicked.value = null
  actionError.value = ''
  sheetView.value = 'readyMeals'
}
/** 목록의 완제품을 다른 상품 카드(DraftAlternativeOption)로 그릴 값. 이미 담긴 건 "지금 담긴 상품" */
const readyMealAlt = (r: DraftReadyMeal): DraftAlternative => ({
  productId: r.productId,
  name: r.name,
  price: r.price,
  salePrice: r.salePrice,
  discountRate: r.discountRate,
  imageUrl: r.imageUrl,
  capacity: r.capacity,
  kcalPer100: r.kcalPer100,
  kind: 'READY_MEAL',
  slotIds: [],
  current: r.inDraft,
})
/** [담기]: 재료는 그대로 두고 완제품만 더 담는다. 겹치는 재료는 서버 안내(CONTAINED)로 알린다 — 뺄지는 사용자가 정한다 */
const addReadyMeal = async (menu: DraftMenuResponse, productId: number | null) => {
  const r = menu.readyMeals.find((m) => m.productId === productId)
  if (!r) return
  await apply([{ type: 'ADD_READY_MEAL', draftMenuId: menu.draftMenuId, productId: r.productId }], {
    reply: (after) => {
      const overlap = after.notices.find((n) => n.type === 'CONTAINED' && n.productId === r.productId)
      return [`완제품 ${josa(r.name, '을를')} 담았어요. 재료는 그대로 뒀어요.`, overlap?.text].filter(Boolean).join('\n')
    },
  })
  readyMealPicked.value = null
}
/** 담긴 상품의 ↻: 따로 더 담은 완제품 (맡은 재료가 없다) 은 완제품 목록으로, 나머지는 후보 화면으로 */
const openChange = (menu: DraftMenuResponse, item: DraftItemResponse) =>
  item.kind === 'READY_MEAL' && !item.slotIds.length ? openReadyMeals(menu) : openCandidates(menu, item)
const removeItem = (item: DraftItemResponse) => apply([{ type: 'REMOVE_ITEM', productId: item.productId }])
/** 처음 추천으로 되돌리기: 고정·뺀 재료를 모두 처음 상태로 (알레르기는 그대로) */
const resetDraft = () => {
  const menus = draft.value?.menus ?? []
  return apply(menus.map((m) => ({ type: 'RESET_MENU', draftMenuId: m.draftMenuId })), {
    reply: (after) => rebuiltReply('처음 추천으로 되돌렸어요.', after, won),
  })
}

/* ---------- 후보 화면 ---------- */

const CANDIDATE_PAGE = 5
const CANDIDATE_FETCH = 20
/** 후보 묶음 하나. 재료 상품은 그 칸의 후보(cursor 로 이어 받기), 완제품·묶음은 대신하는 상품 */
interface CandidateGroup {
  key: string
  /** 묶음 제목. 하나뿐이면 null */
  title: string | null
  list: DraftAlternative[]
  /** 재료 후보만: 이어 받을 칸·커서 */
  slotId: number | null
  menuIngredientId: number | null
  nextCursor: string | null
  shown: number
}
const candLoading = ref(false)
const candMenu = ref<DraftMenuResponse | null>(null)
const candItem = ref<DraftItemResponse | null>(null)
const candGroups = ref<CandidateGroup[]>([])
const candSort = ref<CandidateSort | null>(null)
const candPicked = ref<number | null>(null)
/** 알레르기 표시가 없어 뺀 상품 수 */
const candUnconfirmed = ref(0)
/** 바꾸면 빠지거나 겹치는 재료가 있을 때 확인 */
const candConfirm = ref<SwapPreview | null>(null)
/** 확인 화면에서 [빼기] 를 고른 겹친 상품 */
const candDropOverlap = ref<number[]>([])
const toggleDropOverlap = (productId: number, drop: boolean) => {
  candDropOverlap.value = drop
    ? [...new Set([...candDropOverlap.value, productId])]
    : candDropOverlap.value.filter((id) => id !== productId)
}

const candTitle = computed(() => {
  if (!candMenu.value || !candItem.value) return ''
  return candItem.value.kind === 'READY_MEAL' ? `${candMenu.value.menuName} 완제품` : slotNames(candMenu.value, candItem.value.slotIds).join('·')
})
/** 함량은 재료 후보에만 있다 (묶음·완제품은 없음) */
const candSorts = computed<CandidateSortKey[]>(() =>
  candGroups.value.some((g) => g.slotId !== null) ? ['PRICE', 'DISCOUNT', 'CAPACITY', 'RATIO'] : ['PRICE', 'DISCOUNT', 'CAPACITY'],
)
/** 칩 글자: 고른 칩은 방향까지 ("가격 낮은 순"), 아니면 이름만 */
const sortChipLabel = (key: CandidateSortKey) =>
  candSort.value?.key === key ? `${candidateSortLabel(candSort.value)} ⇅` : CANDIDATE_SORT_NAME[key]
const candView = computed(() =>
  candGroups.value.map((g) => {
    const sorted = sortAlternatives(g.list, candSort.value)
    return { group: g, visible: sorted.slice(0, g.shown), hasMore: g.shown < sorted.length || g.nextCursor !== null }
  }),
)
const candAll = computed(() => candGroups.value.flatMap((g) => g.list))
const candCovers = (a: DraftAlternative) =>
  candMenu.value ? (a.kind === 'READY_MEAL' ? [candMenu.value.menuName] : slotNames(candMenu.value, a.slotIds)) : []

const singleGroup = (key: string, title: string | null, slotId: number, menuIngredientId: number): CandidateGroup => ({
  key,
  title,
  list: [],
  slotId,
  menuIngredientId,
  nextCursor: null,
  shown: CANDIDATE_PAGE,
})

/** 재료 후보 한 쪽 받기 (처음이면 cursor 없이) */
const fetchSingles = async (group: CandidateGroup, exclude: number[]) => {
  if (group.slotId === null || group.menuIngredientId === null) return
  const result = await fetchIngredientCandidates(group.menuIngredientId, allergenNames.value, exclude, CANDIDATE_FETCH, group.nextCursor)
  candUnconfirmed.value = Math.max(candUnconfirmed.value, result.unconfirmedCount)
  const slotId = group.slotId
  group.list = [...group.list, ...result.candidates.content.map((c) => candidateAlternative(c, slotId))]
  group.nextCursor = result.candidates.hasNext ? result.candidates.nextCursor : null
}

/**
 * 재료 상품: 그 칸의 후보. 완제품: 다른 완제품. 묶음: 같은 재료를 대신하는 묶음 +
 * 지금 묶음이 대신하는 재료를 전부 대신하는 묶음이 없으면 재료마다 단일 상품 ("햄만", "소시지만")
 */
const loadCandidates = async (menu: DraftMenuResponse, item: DraftItemResponse) => {
  const ingredientOf = (slotId: number) => menu.ingredients.find((i) => i.slotId === slotId)
  if (item.kind === 'SINGLE') {
    const slotId = pivotSlot(item)
    const mi = slotId === null ? null : (ingredientOf(slotId)?.menuIngredientId ?? null)
    if (slotId === null || mi === null) return
    const group = singleGroup('single', null, slotId, mi)
    candGroups.value = [group]
    await fetchSingles(candGroups.value[0]!, [item.productId])
    return
  }
  const result = await fetchSubstitutes(menu.menuName, allergenNames.value)
  const kind = item.kind
  candUnconfirmed.value = result.unconfirmedCount
  const substitutes = (kind === 'READY_MEAL' ? result.readyMeals : result.partials)
    .filter((p) => p.productId !== item.productId)
    .map((p) => substituteAlternative(p, menu, kind))
    .filter((a): a is DraftAlternative => a !== null && (kind === 'READY_MEAL' || a.slotIds.some((id) => item.slotIds.includes(id))))
  const groups: CandidateGroup[] = []
  if (substitutes.length || kind === 'READY_MEAL') {
    groups.push({
      key: 'substitutes',
      title: kind === 'PARTIAL' ? '같은 재료를 대신하는 묶음' : null,
      list: substitutes,
      slotId: null,
      menuIngredientId: null,
      nextCursor: null,
      shown: CANDIDATE_PAGE,
    })
  }
  // 묶음을 재료마다 단일 상품으로 나누는 건 [재료별로 보기] 화면에서
  candGroups.value = groups
}

/* ---------- 재료별로 보기 (묶음 → 재료마다 단일 상품) ---------- */

interface SplitRow {
  slotId: number
  ingredient: string
  /** 재료 후보 (판정 순서). 비면 못 찾은 재료 */
  list: DraftAlternative[]
  picked: number | null
  /** 끄면 빠진 재료로 둔다 */
  keep: boolean
  /** ↻ 로 후보 목록을 펼쳤는지 */
  open: boolean
}
const SPLIT_SHOWN = 5
const splitRows = ref<SplitRow[]>([])
const splitLoading = ref(false)
const splitPicked = (row: SplitRow) => row.list.find((a) => a.productId === row.picked) ?? null
/** DraftItemRow 에 넘길 모양 */
const splitItemOf = (a: DraftAlternative): DraftItemResponse => ({
  ...a,
  pinned: false,
  quantity: 1,
  grade: null,
  originalDish: null,
  containedSlotIds: [],
})
const splitAmount = computed(() => {
  const item = candItem.value
  if (!item) return total.value.amount
  const added = splitRows.value.reduce((sum, r) => sum + (r.keep ? (splitPicked(r)?.salePrice ?? 0) : 0), 0)
  return total.value.amount - item.salePrice * item.quantity + added
})

/** 묶음이 대신하는 재료마다 추천 상품 1개 (처음 보는 재료는 서버가 판정한다) */
const openSplit = async () => {
  const menu = candMenu.value
  const item = candItem.value
  if (!menu || !item) return
  sheetView.value = 'split'
  actionError.value = ''
  splitLoading.value = true
  splitRows.value = item.slotIds.map((slotId) => ({
    slotId,
    ingredient: slotNames(menu, [slotId]).join(''),
    list: [],
    picked: null,
    keep: true,
    open: false,
  }))
  try {
    await Promise.all(
      splitRows.value.map(async (row) => {
        const mi = menu.ingredients.find((i) => i.slotId === row.slotId)?.menuIngredientId
        if (mi == null) return
        const result = await fetchIngredientCandidates(mi, allergenNames.value, [], CANDIDATE_FETCH)
        row.list = result.candidates.content.map((c) => candidateAlternative(c, row.slotId))
        row.picked = row.list[0]?.productId ?? null
      }),
    )
  } catch (e) {
    actionError.value = toApiError(e).message
  } finally {
    splitLoading.value = false
  }
}

/**
 * [재료별로 바꾸기]: 고른 상품마다 PIN (첫 PIN 이 묶음을 뺀다), 끈 재료는 안 담음(빠진 재료),
 * 못 찾은 재료는 자동으로 둬서 "못 찾은 재료"로 보이게 한다. 한 요청으로 보낸다
 */
const applySplit = async () => {
  const item = candItem.value
  if (!item) return
  const pins: DraftChange[] = []
  const offs: DraftChange[] = []
  const missing: DraftChange[] = []
  for (const row of splitRows.value) {
    const picked = splitPicked(row)
    if (!row.list.length) missing.push({ type: 'SET_SLOT_STATE', slotId: row.slotId, state: 'AUTO' })
    else if (row.keep && picked) pins.push({ type: 'PIN', slotId: row.slotId, productId: picked.productId })
    else offs.push({ type: 'SET_SLOT_STATE', slotId: row.slotId, state: 'OFF' })
  }
  if (!pins.length) offs.unshift({ type: 'REMOVE_ITEM', productId: item.productId })
  const head = `${josa(item.name, '을를')} 빼고 재료별로 담았어요.`
  await apply([...pins, ...offs, ...missing], { reply: (after) => rebuiltReply(head, after, won) })
}

/* ---------- [재료 직접 고르기]: 알레르기 표시가 없어 뺀 상품을 경고와 함께 보고 고른다 (2026-12-21) ---------- */
const confirmSlot = ref<{ slotId: number; ingredient: string } | null>(null)
const confirmList = ref<DraftAlternative[]>([])
const confirmPicked = ref<number | null>(null)
const confirmLoading = ref(false)

const openConfirm = async (menu: DraftMenuResponse, slotId: number) => {
  const mi = menu.ingredients.find((i) => i.slotId === slotId)?.menuIngredientId
  if (mi == null) return
  confirmSlot.value = { slotId, ingredient: slotNames(menu, [slotId]).join('') }
  confirmList.value = []
  confirmPicked.value = null
  actionError.value = ''
  sheetView.value = 'confirm'
  confirmLoading.value = true
  if (draft.value?.allergenIds.length) await loadAllergens()
  try {
    const result = await fetchIngredientCandidates(mi, allergenNames.value, [], CANDIDATE_FETCH, null, true)
    confirmList.value = result.candidates.content.map((c) => candidateAlternative(c, slotId))
  } catch (e) {
    actionError.value = toApiError(e).message
  } finally {
    confirmLoading.value = false
  }
}

/** 직접 확인했다는 표시와 함께 고정. 이 대화의 알레르기를 바꾸면 다시 확인해야 한다 */
const applyConfirm = async () => {
  const slot = confirmSlot.value
  const picked = confirmList.value.find((a) => a.productId === confirmPicked.value)
  if (!slot || !picked) return
  const ok = await apply([{ type: 'PIN', slotId: slot.slotId, productId: picked.productId, confirmUnlabeled: true }], {
    reply: () => `${josa(picked.name, '을를')} ${slot.ingredient}로 담았어요. 알레르기 표시가 없는 상품이라 원재료를 꼭 확인해 주세요.`,
  })
  if (ok) sheetView.value = 'cart'
}

/**
 * 다른 상품 화면. 묶음(PARTIAL)인데 대신할 다른 묶음이 없으면 [재료별로 보기] 를 바로 연다 (split 이면 늘).
 * 완제품인데 비슷한 완제품이 없으면 안내만 (정렬 칩·[이걸로 바꾸기] 를 숨긴다)
 */
const openCandidates = async (menu: DraftMenuResponse, item: DraftItemResponse, split = false) => {
  candMenu.value = menu
  candItem.value = item
  candGroups.value = []
  candSort.value = null
  candPicked.value = null
  candConfirm.value = null
  candUnconfirmed.value = 0
  actionError.value = ''
  sheetView.value = 'candidates'
  candLoading.value = true
  if (draft.value?.allergenIds.length) await loadAllergens()
  try {
    await loadCandidates(menu, item)
  } catch (e) {
    actionError.value = toApiError(e).message
  } finally {
    candLoading.value = false
  }
  if (item.kind === 'PARTIAL' && !actionError.value && (split || !candAll.value.length)) await openSplit()
}
/** 고를 후보가 하나도 없다 (정렬로 거른 게 아니라 원래 없음) */
const candEmpty = computed(() => !candLoading.value && !candAll.value.length)

/** 처음 누르면 기본 방향, 다시 누르면 낮은 순 ↔ 높은 순. [추천] 은 정렬을 푼다 */
const toggleSort = (key: CandidateSortKey | null) => {
  if (key === null) candSort.value = null
  else candSort.value = { key, desc: candSort.value?.key === key ? !candSort.value.desc : CANDIDATE_SORT_FIRST_DESC[key] }
  candGroups.value.forEach((g) => (g.shown = CANDIDATE_PAGE))
}

const moreCandidates = async (group: CandidateGroup) => {
  if (group.shown < group.list.length) {
    group.shown += CANDIDATE_PAGE
    return
  }
  if (!group.nextCursor || !candItem.value) return
  candLoading.value = true
  try {
    await fetchSingles(group, group.key === 'single' ? [candItem.value.productId] : [])
    group.shown += CANDIDATE_PAGE
  } catch (e) {
    actionError.value = toApiError(e).message
  } finally {
    candLoading.value = false
  }
}

/** 보낼 칸: 지금 상품이 덮는 칸 중 고른 상품도 덮는 칸 (그래야 지금 상품이 빠진다) */
const swapSlot = (picked: DraftAlternative, item: DraftItemResponse) =>
  picked.slotIds.find((id) => item.slotIds.includes(id)) ?? picked.slotIds[0]

/** 고른 상품을 고정하고, 확인 화면에서 [빼기] 를 고른 겹친 상품을 같은 요청에서 뺀다 */
const swap = async () => {
  const picked = candAll.value.find((a) => a.productId === candPicked.value)
  const item = candItem.value
  if (!picked || !item) return
  const slotId = swapSlot(picked, item)
  if (slotId === undefined) return
  const criterion = candSort.value ? candidateSortLabel(candSort.value) : undefined
  const drops = candDropOverlap.value.map((productId): DraftChange => ({ type: 'REMOVE_ITEM', productId }))
  if (await apply([{ type: 'PIN', slotId, productId: picked.productId }, ...drops], { criterion })) candConfirm.value = null
}

/** [이걸로 바꾸기]: 빠지거나 겹치는 재료가 있으면 먼저 차이를 보여 주고 묻는다 */
const pickCandidate = () => {
  const picked = candAll.value.find((a) => a.productId === candPicked.value)
  if (!picked || !candMenu.value || !candItem.value) return
  const slotId = swapSlot(picked, candItem.value)
  if (slotId === undefined) return
  const preview = swapPreview(candMenu.value, candItem.value, picked, slotId)
  candDropOverlap.value = []
  if (preview.lost.length || preview.overlaps.length) candConfirm.value = preview
  else swap()
}

/** 빠지는 재료 · 영향 · 묻는 말 */
const confirmText = computed(() => {
  const c = candConfirm.value
  if (!c) return null
  const names = (list: SwapPreview['lost']) => list.map((i) => i.ingredient).join('·')
  const lost = names(c.lost)
  const required = c.lost.filter((i) => i.type === 'REQUIRED')
  const optional = c.lost.filter((i) => i.type !== 'REQUIRED')
  const lines: string[] = []
  if (lost) {
    lines.push(`${josa(lost, '은는')} 장바구니에서 빠지고 "빠진 재료"에 남아요. 필요하면 다시 담을 수 있어요.`)
    if (required.length) lines.push(`${josa(names(required), '은는')} ${candMenu.value?.menuName ?? ''}의 필수 재료예요.`)
    if (optional.length) lines.push(`${josa(names(optional), '은는')} 없어도 괜찮은 재료예요.`)
  }
  if (c.gained.length) lines.push(`${josa(c.gained.join('·'), '이가')} 더 들어 있어요.`)
  // 총액: 겹친 상품 [빼기] 고른 것까지
  const dropped = c.overlaps.filter((o) => candDropOverlap.value.includes(o.productId)).reduce((sum, o) => sum + o.salePrice, 0)
  const before = total.value.amount
  const after = before - c.priceDelta - dropped
  if (after !== before) lines.push(`총액은 ${won(before)} → ${won(after)}이에요.`)
  return {
    title: `${josa(c.to, '으로')} 바꾸면`,
    lines,
    question: `그래도 ${josa(c.from, '을를')} ${josa(c.to, '으로')} 바꿀까요?`,
  }
})

/* ---------- 알레르기 화면 ---------- */

const allergyPicked = ref<number[]>([])
const allergySaveTo = ref<'draft' | 'me'>('draft')
const openAllergy = async () => {
  if (!draft.value) return
  allergyPicked.value = [...new Set([...draft.value.allergenIds, ...suggestedAllergenIds.value])]
  allergySaveTo.value = 'draft'
  actionError.value = ''
  sheetView.value = 'allergy'
  await loadAllergens()
}
const applyAllergy = async () => {
  actionError.value = ''
  if (allergySaveTo.value === 'me') {
    try {
      await saveMyAllergens(allergyPicked.value)
    } catch (e) {
      actionError.value = toApiError(e).message
      return
    }
  }
  if (await apply([{ type: 'SET_ALLERGIES', allergenIds: allergyPicked.value }])) suggestedAllergenIds.value = []
}

/* [다이어트 중] 스위치: 바로 바꾸지 않고 어디에 저장할지 먼저 묻는다 (알레르기와 같다) */
const dietPicked = ref(false)
const dietSaveTo = ref<'draft' | 'me'>('draft')
const openDiet = (lowCalorie: boolean) => {
  dietPicked.value = lowCalorie
  dietSaveTo.value = 'draft'
  actionError.value = ''
  sheetView.value = 'diet'
}
const applyDiet = async () => {
  actionError.value = ''
  const lowCalorie = dietPicked.value
  if (dietSaveTo.value === 'me') {
    try {
      await saveMyDiet(lowCalorie)
    } catch (e) {
      actionError.value = toApiError(e).message
      return
    }
  }
  await apply([{ type: 'SET_LOW_CALORIE', lowCalorie }], {
    reply: (after) => rebuiltReply(lowCalorie ? '100g당 열량 표시가 낮은 상품으로 다시 골랐어요.' : '열량은 따지지 않고 다시 골랐어요.', after, won),
  })
}

/* ---------- 담기 ---------- */

const committedCart = ref<CartResponse | null>(null)
/** 담은 직후 아래에서 올라오는 시트: [바로 결제하기] · [장바구니로] · [계속 대화하기] */
const committedOpen = ref(false)
/** 그 시트의 덧붙임 (이미 있던 상품을 묶음으로 옮겼다 · 전에 담은 것을 바꿨다). 대화에는 "담았어요" 만 남긴다 */
const committedNote = ref('')
const committedProductIds = ref<number[]>([])
const committedRows = computed(
  () => committedCart.value?.items.filter((i) => committedProductIds.value.includes(i.productId)) ?? [],
)
/**
 * [결제하기]: 장바구니에 담지 않고 이 상품들로 바로 주문한다 (주문은 장바구니와 분리돼 있다). 장바구니의 같은 요리 재료는 묻지 않는다.
 * 1. "이 상품들로 주문할까요?" 시트 — 상품·금액 + "결제는 채소니 wallet(잔액)으로" 안내 (2026-12-22)
 * 2. [주문서 바로가기] → 주문서 (쿠폰을 고르고 결제) / [결제 바로 진행하기] → 잔액으로 바로 결제
 * 3. 잔액이 모자라면 "충전하고 진행할까요?" 시트 → [충전하기] 는 바로 토스 결제창을 띄운다 (충전 화면 없음). 결제창 안의
 *    결제는 사용자가 하고, 충전이 확정되면 충전 완료 화면이 이 주문을 잔액으로 결제한다 (주문서의 [충전하고 결제하기] 와 같은 흐름)
 * 한 번 연 시트에서 만든 주문은 다시 쓴다 — 버튼을 다시 눌러도 주문서가 여러 개 생기지 않게
 */
const payOpen = ref(false)
const payRows = computed<OrderItem[]>(() =>
  (draft.value ? allItems(draft.value) : []).map((i) => ({
    productId: i.productId,
    name: i.name,
    tone: 'neutral',
    imageUrl: i.imageUrl,
    quantity: i.quantity,
    originalPrice: i.price,
    salePrice: i.salePrice,
    lineAmount: i.salePrice * i.quantity,
  })),
)
const payOrder = ref<{ orderId: number; total: number } | null>(null)
const chargeAsk = ref<{ orderId: number; total: number; balance: number } | null>(null)
const chargeAskOpen = computed({
  get: () => chargeAsk.value !== null,
  set: (open: boolean) => {
    if (!open) chargeAsk.value = null
  },
})
const commitAndPay = () => {
  if (!payRows.value.length) return
  orderError.value = ''
  payOrder.value = null
  payOpen.value = true
}
/** 이 시트에서 만든 주문 (없으면 만든다). 서버가 계산한 결제 금액을 같이 둔다 */
const ensureOrder = async () => {
  if (payOrder.value) return payOrder.value
  const created = await createOrder(payRows.value.map((i) => ({ productId: i.productId, quantity: i.quantity })), draft.value?.draftId)
  rememberWalletOnly(created.orderId)
  if (draft.value) rememberAiCartDraft(created.orderId, draft.value.draftId)
  payOrder.value = { orderId: created.orderId, total: created.totalAmount }
  return payOrder.value
}
const orderDraft = async (mode: 'checkout' | 'pay') => {
  ordering.value = true
  orderError.value = ''
  try {
    const order = await ensureOrder()
    if (mode === 'checkout') {
      payOpen.value = false
      router.push(`/orders/${order.orderId}/checkout`)
      return
    }
    const { balance } = await fetchWallet()
    if (balance < order.total) {
      payOpen.value = false
      chargeError.value = ''
      chargeAsk.value = { ...order, balance }
      return
    }
    const paid = await startPayment(order.orderId, 'WALLET')
    payOpen.value = false
    router.replace({ path: '/payments/success', query: { order: paid.orderId, method: 'wallet' } })
  } catch (e) {
    // 503: 서버도 결과를 모른다 — 실패로 알리지 않고 확인 중 화면으로 (다시 결제하지 않게)
    if (isPendingResult(e) && payOrder.value) {
      router.replace({ path: '/payments/success', query: { order: payOrder.value.orderId, pending: 1 } })
      return
    }
    orderError.value = toApiError(e).message
  } finally {
    ordering.value = false
  }
}
/** [충전하기]: 부족분을 만원 단위로 올린 금액으로 바로 토스 결제창. 충전·결제 확정은 충전 완료 화면이 한다 (next-order) */
const charging = ref(false)
const chargeError = ref('')
const goCharge = async () => {
  const ask = chargeAsk.value
  if (!ask) return
  charging.value = true
  chargeError.value = ''
  try {
    await chargeWithToss(chargeFor(ask.total - ask.balance), ask.orderId)
  } catch (e) {
    chargeError.value = e instanceof Error && !('response' in e) ? e.message : toApiError(e).message
  } finally {
    charging.value = false
  }
}

/** 담은 뒤 다시 고치면 "장바구니에 담았어요" 카드는 지난 내용이라 내린다 */
watch(
  () => draft.value?.status,
  (status) => {
    if (status !== 'DRAFTING') return
    committedCart.value = null
    committedOpen.value = false
  },
)

/**
 * 장바구니에 이 초안과 같은 요리로 채소니가 담아 둔 상품 (이 초안이 전에 담은 것 + 다른 대화가 같은 요리로 담은 것).
 * 있으면 담기 전에 보여 주고 바꿀지·더 담을지 묻는다. 요리는 장바구니 응답의 aiCartMenus 이름으로 맞춘다
 */
const sameDishRows = ref<CartItem[]>([])
const recommitOpen = ref(false)
const sameDishMenus = computed(() => draft.value?.menus.map((m) => m.menuName).join('·') ?? '')

/** [장바구니에 담기]: 같은 요리로 담아 둔 상품이 있으면 먼저 묻고, 없으면 바로 담는다 */
const commit = async () => {
  const current = draft.value
  if (!current) return
  busy.value = true
  actionError.value = ''
  try {
    await cart.load()
  } catch (e) {
    actionError.value = toApiError(e).message
    busy.value = false
    return
  }
  busy.value = false
  const menus = new Set(current.menus.map((m) => m.menuName))
  sameDishRows.value = cart.items.filter((i) => i.aiCartMenus.some((m) => menus.has(m.menuName)))
  if (sameDishRows.value.length) {
    recommitOpen.value = true
    return
  }
  await commitWith('ADD')
}

/**
 * 담기. ADD: 장바구니에 이미 있던 상품은 서버가 묻지 않고 채소니 묶음으로 옮긴다 (수량은 더하지 않는다).
 * REPLACE: 같은 요리로 담아 둔 상품을 빼고 지금 장바구니로 바꾼다. 담은 뒤에도 장바구니 시트는 남아 계속 고칠 수 있다
 */
const commitWith = async (mode: 'ADD' | 'REPLACE') => {
  const current = draft.value
  if (!current) return
  recommitOpen.value = false
  busy.value = true
  actionError.value = ''
  try {
    const inCart = new Set(cart.items.map((i) => i.product.id))
    const moved = mode === 'ADD' ? allItems(current).filter((i) => inCart.has(i.productId)).map((i) => i.name) : []
    const replaced = mode === 'REPLACE' ? sameDishRows.value.length : 0
    const result = await commitDraft(current.draftId, current.version, mode)
    committedProductIds.value = allItems(current).map((i) => i.productId)
    committedCart.value = result
    show(await fetchDraft(current.draftId)) // 담음 상태·새 버전으로 (다시 고치고 담을 수 있게)
    const movedText = moved.length ? ` 장바구니에 이미 있던 ${moved.join('·')}도 채소니 묶음에 같이 넣었어요.` : ''
    const replacedText = replaced ? ` 전에 ${sameDishMenus.value}로 담아 둔 ${replaced}개는 빼고 바꿨어요.` : ''
    say('assistant', '장바구니에 담았어요.')
    committedNote.value = `${movedText}${replacedText}`.trim()
    orderError.value = ''
    sheetOpen.value = false
    committedOpen.value = true
    cart.load()
  } catch (e) {
    const error = toApiError(e)
    if (error.code === 'AICART409-DRAFT_VERSION') await reload(current.draftId)
    actionError.value = error.message
  } finally {
    busy.value = false
  }
}

/** 방금 담은 장바구니 행으로 주문서를 만든다 (장바구니 화면의 주문하기와 같다) */
const ordering = ref(false)
const orderError = ref('')
const payNow = async () => {
  if (!committedRows.value.length) return
  ordering.value = true
  orderError.value = ''
  try {
    const created = await createOrder(committedRows.value.map((i) => ({ productId: i.productId, quantity: i.quantity })), draft.value?.draftId)
    rememberCartItems(created.orderId, committedRows.value.map((i) => i.cartItemId))
    rememberWalletOnly(created.orderId)
    if (draft.value) rememberAiCartDraft(created.orderId, draft.value.draftId)
    router.push(`/orders/${created.orderId}/checkout`)
  } catch (e) {
    orderError.value = toApiError(e).message
  } finally {
    ordering.value = false
  }
}
</script>

<template>
  <PageLayout background="agent">
    <template #header>
      <AppHeader title="채소니 AI" back-fallback="/">
        <template #actions>
          <BaseButton v-if="messages.length || draft" variant="ghost" size="sm" :disabled="busy || creating" @click="askStartOver">새 대화</BaseButton>
          <BaseButton variant="ghost" size="sm" to="/ai-cart/history">내역</BaseButton>
        </template>
      </AppHeader>
    </template>

    <div class="ai-cart">
      <!-- 대화가 시작돼도 소개를 유지하고, 메시지는 이 아래에 쌓는다. -->
      <ShoppingAgent />
      <div v-if="!messages.length && !draft && !creating" class="ai-cart__chips">
        <BaseChip @click="send('부대찌개')">부대찌개 장바구니 꾸리기</BaseChip>
        <BaseChip :disabled="checking" @click="checkCart()">내 장바구니 검사하기</BaseChip>
      </div>

      <template v-for="m in messages" :key="m.id">
        <ChatBubble :role="m.role">
          <template #avatar><AgentAvatar profile /></template>
          {{ m.text }}
        </ChatBubble>
        <CartCheckPicker v-if="m.pick && cart.items.length" :items="cart.items" :disabled="checking" @check="checkPicked(m, $event)" />
        <div v-if="m.role === 'assistant' && m.actions?.length" class="ai-cart__actions">
          <BaseButton
            v-for="a in m.actions"
            :key="a.label"
            :variant="a.kind === 'KEEP' || (a.kind === 'PICK_ALLERGY' && m.actions.length > 1) ? 'outline' : a.kind === 'REMOVE_CART' ? 'outline-danger' : 'primary'"
            size="sm"
            :disabled="busy || checking || (!drafting && a.kind !== 'PICK_ALLERGY' && a.kind !== 'REMOVE_CART' && a.kind !== 'CHECK')"
            @click="runAction(m, a)"
          >
            {{ a.label }}
          </BaseButton>
        </div>
      </template>

      <ChatBubble v-if="chatting || checking" thinking>
        <template #avatar><AgentAvatar profile /></template>
        생각하고 있어요…
      </ChatBubble>

      <div v-if="draft?.status === 'FAILED'" class="ai-cart__actions">
        <BaseButton size="sm" @click="retry">다시 요청하기</BaseButton>
      </div>

    </div>

    <template #footer>
      <BottomCTA direction="column">
        <DraftTotalButton v-if="drafting" :count="total.count" :amount="total.amount" :ready="total.count > 0 && !busy" @click="openCart" />
        <ChatInput
          ref="chatInput"
          v-model="input"
          :placeholder="drafting ? '예) 양파는 빼고 김치는 집에 있어' : '예) 부대찌개, 김치는 집에 있어'"
          :disabled="creating || busy"
          voice
          voice-guide
          @voice-ask="askMic"
          @submit="send"
          @voice-error="say('assistant', $event)"
          @listening="listening = $event"
        />
      </BottomCTA>
    </template>

    <ProgressOverlay v-if="overlay" :message="overlay.message" :steps="overlay.steps" :leavable="overlay.leavable" @leave="router.push('/')" />

    <!-- 장바구니 시트: 장바구니 · 후보 · 알레르기 -->
    <BottomSheet v-model:open="sheetOpen" label="장바구니">
      <template v-if="draft && drafting">
        <!-- 장바구니 -->
        <template v-if="sheetView === 'cart'">
          <NoticeBanner v-if="cartNotice">{{ cartNotice }}</NoticeBanner>
          <DraftMenuSection
            v-for="(menu, menuIndex) in draft.menus"
            :key="menu.draftMenuId"
            :menu="menu"
            :count="total.count"
            :amount="total.amount"
            :disabled="busy"
            :paid-order-id="paidOrderId"
            :summary="menuIndex === 0"
            @commit="guardPaid() || commit()"
            @pay="guardPaid() || commitAndPay()"
            @copy="guardPaid()"
            @change="guardPaid() || openChange(menu, $event)"
            @remove="guardPaid() || removeItem($event)"
            @ready-meals="guardPaid() || openReadyMeals(menu)"
            @add="guardPaid() || addSlot($event)"
            @confirm="guardPaid() || openConfirm(menu, $event)"
          >
            <!-- 건강 정보는 대화 하나에 하나라 첫 메뉴 위에만 둔다 -->
            <template v-if="menuIndex === 0" #conditions>
              <!-- 마이의 건강 정보와 같은 줄 모양. 바꾸면 어디에 저장할지 시트에서 묻는다 -->
              <SettingRow label="알레르기" :description="allergenNames.join(' · ') || '없음'">
                <template #action>
                  <BaseButton variant="ghost" size="sm" :disabled="busy" @click="guardPaid() || openAllergy()">{{ allergenNames.length ? '수정하기' : '등록하기' }}</BaseButton>
                </template>
              </SettingRow>
              <BaseSwitch
                :model-value="draft.lowCalorie"
                label="다이어트 중"
                :description="draft.lowCalorie ? '같은 재료 중 100g당 열량이 낮은 상품으로 골랐어요' : '켜면 열량이 낮은 상품을 먼저 골라요'"
                :disabled="busy"
                @update:model-value="guardPaid() || openDiet($event)"
              />
              <NoticeBanner v-if="unsupportedAllergies.length">
                <strong>{{ unsupportedAllergies.join('·') }}</strong>는 거를 수 없어요. 상품 정보를 직접 확인해 주세요.
              </NoticeBanner>
            </template>
          </DraftMenuSection>
          <NoticeBanner v-if="actionError" dot>{{ actionError }}</NoticeBanner>
          <SectionCard v-if="reasons.length" divided title="왜 이렇게 담았나요">
            <BaseList>
              <li v-for="n in reasons" :key="`${n.type}-${n.text}`" class="ai-cart__reason">
                <BaseIcon :name="reasonIcon(n.type)" :size="16" />
                <span>{{ n.text }}</span>
              </li>
            </BaseList>
          </SectionCard>
          <BaseButton v-if="!paidOrderId" variant="ghost" size="md" block :disabled="busy" @click="resetDraft">처음 추천으로 되돌리기</BaseButton>
        </template>

        <!-- 완제품 보기 -->
        <template v-else-if="sheetView === 'readyMeals' && readyMealMenu">
          <div class="sheet__nav">
            <BaseButton variant="ghost" size="sm" @click="sheetView = 'cart'">‹ 장바구니</BaseButton>
          </div>
          <SheetHeader>{{ readyMealMenu.menuName }} 완제품<template #description>담으면 지금 재료는 그대로 두고 완제품만 더 담겨요. 완제품이 대신하는 재료는 직접 빼 주세요.</template></SheetHeader>
          <!-- 다른 상품 시트와 같은 카드·흐름: 하나 고르고 아래 [담기]. 이미 담긴 완제품은 고를 수 없다 -->
          <BaseFieldset v-if="readyMealMenu.readyMeals.length">
            <BaseText as="legend" variant="legend" class="sheet__legend">완제품 {{ readyMealMenu.readyMeals.length }}개</BaseText>
            <DraftAlternativeOption
              v-for="r in readyMealMenu.readyMeals"
              :key="r.productId"
              v-model="readyMealPicked"
              name="ready-meal"
              :alternative="readyMealAlt(r)"
              :covers="r.ingredients.length ? r.ingredients : [readyMealMenu.menuName]"
              :disabled="r.inDraft"
            />
          </BaseFieldset>
          <BaseText v-else as="p" variant="caption" class="sheet__status">담을 수 있는 완제품이 없어요.</BaseText>
          <NoticeBanner v-if="actionError" dot>{{ actionError }}</NoticeBanner>
          <BaseButton v-if="readyMealMenu.readyMeals.length" block :disabled="busy || readyMealPicked === null" @click="addReadyMeal(readyMealMenu, readyMealPicked)">담기</BaseButton>
        </template>

        <!-- 후보 -->
        <template v-else-if="sheetView === 'candidates'">
          <div class="sheet__nav">
            <BaseButton variant="ghost" size="sm" @click="sheetView = 'cart'">‹ 장바구니</BaseButton>
          </div>
          <SheetHeader>{{ candTitle }} 다른 상품<template #description>지금 담긴 상품: {{ candItem?.name }}</template></SheetHeader>

          <!-- 바꾸면 빠지는 재료가 있을 때 -->
          <SectionCard v-if="candConfirm && confirmText" tone="danger" :title="confirmText.title">
            <BaseList>
              <li v-for="line in confirmText.lines" :key="line">{{ line }}</li>
            </BaseList>
            <div v-for="o in candConfirm.overlaps" :key="o.productId" class="sheet__list">
              <BaseText as="span" variant="caption">
                {{ josa(o.shared.join('·'), '은는') }} 이미 담은 {{ o.name }}에도 있어요.{{ o.removable ? '' : ' 다른 재료도 들어 있어 그대로 둬요.' }}
              </BaseText>
              <div v-if="o.removable" class="ai-cart__chips">
                <BaseChip tone="outline" :selected="candDropOverlap.includes(o.productId)" @click="toggleDropOverlap(o.productId, true)">
                  {{ o.name }} 빼기
                </BaseChip>
                <BaseChip tone="outline" :selected="!candDropOverlap.includes(o.productId)" @click="toggleDropOverlap(o.productId, false)">
                  둘 다 두기
                </BaseChip>
              </div>
            </div>
            <strong>{{ confirmText.question }}</strong>
            <div class="ai-cart__actions">
              <BaseButton variant="outline" size="md" :disabled="busy" @click="candConfirm = null">유지</BaseButton>
              <BaseButton :loading="busy" size="md" :disabled="busy" @click="swap">바꾸기</BaseButton>
            </div>
          </SectionCard>

          <template v-else>
            <div v-if="!candEmpty" class="ai-cart__chips">
              <BaseChip tone="outline" :selected="!candSort" @click="toggleSort(null)">추천</BaseChip>
              <BaseChip v-for="s in candSorts" :key="s" tone="outline" :selected="candSort?.key === s" @click="toggleSort(s)">
                {{ sortChipLabel(s) }}
              </BaseChip>
            </div>
            <BaseFieldset v-for="v in candEmpty ? [] : candView" :key="v.group.key">
              <BaseText as="legend" variant="legend" class="sheet__legend">
                {{ v.group.title ?? (candSort ? candidateSortLabel(candSort) : '추천 순') }}
              </BaseText>
              <DraftAlternativeOption
                v-for="a in v.visible"
                :key="a.productId"
                v-model="candPicked"
                name="candidate"
                :alternative="a"
                :covers="candCovers(a)"
              />
              <BaseText v-if="!candLoading && !v.visible.length" as="p" variant="caption" class="sheet__status">
                {{ candSort?.key === 'DISCOUNT' ? '할인 중인 상품이 없어요.' : '맞는 상품이 없어요.' }}
              </BaseText>
              <BaseButton v-if="v.hasMore && !candLoading" variant="ghost" size="sm" block @click="moreCandidates(v.group)">
                {{ v.group.title ? `${v.group.title} 더 보기` : '후보 더 보기' }}
              </BaseButton>
            </BaseFieldset>
            <template v-if="candLoading">
              <DraftItemRow v-for="n in 3" :key="n" loading />
            </template>
            <BaseText v-else-if="candEmpty" as="p" variant="caption" class="sheet__status">
              {{ candItem?.kind === 'READY_MEAL' ? '비슷한 완제품을 못 찾았어요.' : '대신 담을 상품이 없어요.' }}
            </BaseText>
            <BaseText v-if="candUnconfirmed" as="span" variant="caption">알레르기 표시가 없는 상품 {{ candUnconfirmed }}개는 뺐어요.</BaseText>
            <NoticeBanner v-if="actionError" dot>{{ actionError }}</NoticeBanner>
            <BaseButton :loading="busy" v-if="!candEmpty" block :disabled="busy || candPicked === null" @click="pickCandidate">이걸로 바꾸기</BaseButton>
            <BaseButton v-if="candItem?.kind === 'PARTIAL'" variant="outline" block :disabled="busy" @click="openSplit">
              재료별로 보기
            </BaseButton>
          </template>
        </template>

        <!-- 재료별로 보기 -->
        <template v-else-if="sheetView === 'split'">
          <div class="sheet__nav">
            <BaseButton v-if="candAll.length" variant="ghost" size="sm" @click="sheetView = 'candidates'">‹ 다른 상품</BaseButton>
            <BaseButton v-else variant="ghost" size="sm" @click="sheetView = 'cart'">‹ 장바구니</BaseButton>
          </div>
          <SheetHeader>{{ candItem ? josa(candItem.name, '을를') : '' }} 재료별로 담으면<template #description>✕ 로 뺀 재료는 "빠진 재료"에 남아요.</template></SheetHeader>
          <template v-if="splitLoading">
            <DraftItemRow v-for="n in 2" :key="n" loading />
          </template>
          <template v-else>
            <template v-for="row in splitRows" :key="row.slotId">
              <BaseText v-if="!row.list.length" as="p" variant="caption" class="sheet__status">{{ josa(row.ingredient, '은는') }} 맞는 상품을 못 찾았어요.</BaseText>
              <template v-else-if="row.keep && splitPicked(row)">
                <DraftItemRow
                  :item="splitItemOf(splitPicked(row)!)"
                  :covers="[row.ingredient]"
                  editable
                  :linked="false"
                  :disabled="busy"
                  @change="row.open = !row.open"
                  @remove="row.keep = false"
                />
                <BaseFieldset v-if="row.open">
                  <BaseText as="legend" variant="legend" class="sheet__legend">{{ row.ingredient }} 다른 상품</BaseText>
                  <DraftAlternativeOption
                    v-for="a in row.list.slice(0, SPLIT_SHOWN)"
                    :key="a.productId"
                    :model-value="row.picked"
                    :name="`split-${row.slotId}`"
                    :alternative="a"
                    :covers="[row.ingredient]"
                    @update:model-value="(v) => { row.picked = v ?? row.picked; row.open = false }"
                  />
                </BaseFieldset>
              </template>
              <div v-else class="ai-cart__chips">
                <BaseChip @click="row.keep = true">+ {{ row.ingredient }}</BaseChip>
              </div>
            </template>
            <SummaryRow label="총액" :value="`${won(total.amount)} → ${won(splitAmount)}`" />
          </template>
          <NoticeBanner v-if="actionError" dot>{{ actionError }}</NoticeBanner>
          <div class="ai-cart__actions">
            <BaseButton variant="outline" size="md" :disabled="busy" @click="sheetView = 'cart'">유지</BaseButton>
            <BaseButton :loading="busy" size="md" :disabled="busy || splitLoading" @click="applySplit">재료별로 바꾸기</BaseButton>
          </div>
        </template>

        <!-- 재료 직접 고르기 (알레르기 표시 없는 상품) -->
        <template v-else-if="sheetView === 'confirm'">
          <div class="sheet__nav">
            <BaseButton variant="ghost" size="sm" @click="sheetView = 'cart'">‹ 장바구니</BaseButton>
          </div>
          <SheetHeader>{{ confirmSlot?.ingredient }} 직접 고르기</SheetHeader>
          <NoticeBanner dot>
            알레르기 표시가 없는 상품이에요. <strong>{{ allergenNames.join('·') }}</strong> 성분이 없다고 장담할 수 없으니
            상품 상세의 원재료를 확인하고 골라 주세요.
          </NoticeBanner>
          <template v-if="confirmLoading">
            <DraftItemRow v-for="n in 2" :key="n" loading />
          </template>
          <BaseText v-else-if="!confirmList.length" as="p" variant="caption" class="sheet__status">고를 수 있는 상품이 없어요.</BaseText>
          <BaseFieldset v-else>
            <BaseText as="legend" variant="legend" class="sheet__legend">표시 없는 상품 {{ confirmList.length }}개</BaseText>
            <DraftAlternativeOption
              v-for="a in confirmList"
              :key="a.productId"
              v-model="confirmPicked"
              name="confirm-unlabeled"
              :alternative="a"
              :covers="[confirmSlot?.ingredient ?? '']"
            />
          </BaseFieldset>
          <NoticeBanner v-if="actionError" dot>{{ actionError }}</NoticeBanner>
          <BaseButton :loading="busy" block :disabled="busy || confirmPicked === null" @click="applyConfirm">확인했어요, 담기</BaseButton>
        </template>

        <!-- 알레르기 -->
        <template v-else-if="sheetView === 'allergy'">
          <div class="sheet__nav">
            <BaseButton variant="ghost" size="sm" @click="sheetView = 'cart'">‹ 장바구니</BaseButton>
          </div>
          <SheetHeader>{{ allergenNames.length ? '알레르기 수정' : '알레르기 등록' }}<template #description>고른 알레르기가 든 상품은 빼고 그 재료만 다시 담아요.</template></SheetHeader>
          <NoticeBanner v-if="unsupportedAllergies.length">
            <strong>{{ unsupportedAllergies.join('·') }}</strong>는 목록에 없어서 거를 수 없어요. 상품 정보를 직접 확인해 주세요.
          </NoticeBanner>
          <AllergenPicker v-model="allergyPicked" :allergens="allergens" :suggested-ids="suggestedAllergenIds" />
          <BaseFieldset>
            <BaseText as="legend" variant="legend" class="sheet__legend">어디에 저장할까요?</BaseText>
            <OptionCard v-model="allergySaveTo" name="allergy-save" value="me" title="내 정보에도 저장" description="다음 AI 장보기도 이 알레르기로 시작해요." />
            <OptionCard v-model="allergySaveTo" name="allergy-save" value="draft" title="이번 장보기에만" description="내 정보는 그대로 둬요." />
          </BaseFieldset>
          <NoticeBanner v-if="actionError" dot>{{ actionError }}</NoticeBanner>
          <BaseButton :loading="busy" block :disabled="busy" @click="applyAllergy">적용하기</BaseButton>
        </template>

        <!-- 다이어트 중: 어디에 저장할지 -->
        <template v-else-if="sheetView === 'diet'">
          <div class="sheet__nav">
            <BaseButton variant="ghost" size="sm" @click="sheetView = 'cart'">‹ 장바구니</BaseButton>
          </div>
          <SheetHeader>
            {{ dietPicked ? '다이어트 중 켜기' : '다이어트 중 끄기' }}
            <template #description>{{ dietPicked ? '같은 재료의 상품 중 100g당 열량 표시가 낮은 쪽으로 다시 골라요. 표시가 없는 상품은 비교하지 못해요.' : '열량은 따지지 않고 다시 골라요.' }}</template>
          </SheetHeader>
          <BaseFieldset>
            <BaseText as="legend" variant="legend" class="sheet__legend">어디에 저장할까요?</BaseText>
            <OptionCard v-model="dietSaveTo" name="diet-save" value="me" title="내 정보에도 저장" description="다음 AI 장보기도 이 설정으로 시작해요." />
            <OptionCard v-model="dietSaveTo" name="diet-save" value="draft" title="이번 장보기에만" description="내 정보는 그대로 둬요." />
          </BaseFieldset>
          <NoticeBanner v-if="actionError" dot>{{ actionError }}</NoticeBanner>
          <BaseButton :loading="busy" block :disabled="busy" @click="applyDiet">적용하기</BaseButton>
        </template>
      </template>
    </BottomSheet>

    <!-- 말로 입력하는 동안: 채소니가 듣고 있어요 -->
    <ListeningOverlay v-if="listening" :text="input" @stop="chatInput?.stopVoice()" />

    <!-- 검사 전 알레르기 고르기 -->
    <BottomSheet v-model:open="checkAllergyOpen" label="알레르기 고르기">
      <SheetHeader>검사할 알레르기<template #description>내 정보에 저장된 알레르기는 미리 골라 뒀어요.</template></SheetHeader>
      <AllergenPicker v-model="checkAllergyPicked" :allergens="allergens" />
      <BaseFieldset v-if="checkAllergyChanged && checkAllergyPicked.length">
        <BaseText as="legend" variant="legend" class="sheet__legend">내 정보와 달라요. 어디에 적용할까요?</BaseText>
        <OptionCard v-model="checkAllergySaveTo" name="check-allergy-save" value="chat" title="이 대화에만" description="내 정보는 그대로 둬요." />
        <OptionCard v-model="checkAllergySaveTo" name="check-allergy-save" value="me" title="내 정보에도 반영" description="다음 검사와 AI 장보기도 이 알레르기로 시작해요." />
      </BaseFieldset>
      <NoticeBanner v-if="checkAllergyError" dot>{{ checkAllergyError }}</NoticeBanner>
      <BaseButton block :disabled="!checkAllergyPicked.length" @click="saveAndCheck">검사하기</BaseButton>
    </BottomSheet>

    <!-- 검사에서 걸린 상품 빼기 확인 -->
    <BottomSheet v-model:open="removeOpen" label="장바구니에서 빼기">
      <SheetHeader>장바구니에서 뺄까요?<template #description>{{ removeAsk?.names.join(', ') }}</template></SheetHeader>
      <BaseButton variant="outline-danger" block @click="removeFromCart">빼기</BaseButton>
      <BaseButton variant="ghost" size="md" block @click="removeOpen = false">취소</BaseButton>
    </BottomSheet>

    <!-- 결제하기: 장바구니를 거치지 않고 이 상품들로 주문하기 전에 확인 -->
    <BottomSheet v-model:open="payOpen" label="주문 확인">
      <SheetHeader>이 상품들로 주문할까요?<template #description>장바구니에는 담지 않고 바로 주문해요. 쿠폰은 주문서에서 고를 수 있어요.</template></SheetHeader>
      <SectionCard :title="`주문할 상품 ${payRows.length}개`">
        <OrderItemRow v-for="row in payRows" :key="row.productId" :item="row" />
      </SectionCard>
      <SummaryRow label="상품 금액" :value="won(total.amount)" emphasis="strong" />
      <NoticeBanner tone="brand" dot>결제는 <strong>채소니 wallet(잔액)</strong>으로 안전하게 진행돼요.</NoticeBanner>
      <NoticeBanner v-if="orderError" dot>{{ orderError }}</NoticeBanner>
      <BaseButton :loading="ordering" block :disabled="ordering" @click="orderDraft('pay')">결제 바로 진행하기</BaseButton>
      <BaseButton :loading="ordering" variant="outline" block :disabled="ordering" @click="orderDraft('checkout')">주문서 바로가기</BaseButton>
    </BottomSheet>

    <!-- 결제 바로 진행하기인데 잔액이 모자랄 때: 충전은 사용자가 충전 화면에서 한다 -->
    <BottomSheet v-model:open="chargeAskOpen" label="잔액 충전">
      <template v-if="chargeAsk">
        <SheetHeader>잔액이 부족해요. 충전하고 진행할까요?<template #description>토스 결제창에서 만원 단위로 충전해요. 충전이 끝나면 이 주문을 바로 결제해요.</template></SheetHeader>
        <WalletPanel :balance="chargeAsk.balance" :amount="chargeAsk.total" />
        <NoticeBanner v-if="chargeError" dot>{{ chargeError }}</NoticeBanner>
        <BaseButton block :disabled="charging" @click="goCharge">{{ won(chargeFor(chargeAsk.total - chargeAsk.balance)) }} 충전하기</BaseButton>
        <BaseButton variant="ghost" size="md" block @click="chargeAsk = null">취소</BaseButton>
      </template>
    </BottomSheet>

    <!-- 다시 담기: 같은 요리로 담아 둔 상품이 장바구니에 있을 때 -->
    <BottomSheet v-model:open="recommitOpen" label="다시 담기">
      <SheetHeader>장바구니에 {{ sameDishMenus }} 재료가 이미 있어요<template #description>채소니가 {{ sameDishMenus }}로 담아 둔 상품 {{ sameDishRows.length }}개예요. 바꿀지 더 담을지 골라 주세요.</template></SheetHeader>
      <SectionCard :title="`${sameDishMenus}로 담아 둔 상품`">
        <BaseList>
          <li v-for="row in sameDishRows" :key="row.cartItemId">{{ row.product.name }} · {{ row.quantity }}개</li>
        </BaseList>
      </SectionCard>
      <NoticeBanner>
        바꾸기는 위 상품을 빼고 지금 장바구니로 담아요. 다른 요리도 같이 쓰는 상품은 남겨요. 더 담기는 위 상품을 그대로 두고 담아요.
      </NoticeBanner>
      <BaseButton :loading="busy" block :disabled="busy" @click="commitWith('REPLACE')">지금 장바구니로 바꾸기</BaseButton>
      <BaseButton :loading="busy" variant="outline" block :disabled="busy" @click="commitWith('ADD')">그대로 두고 더 담기</BaseButton>
      <BaseButton variant="ghost" size="md" block @click="recommitOpen = false">취소</BaseButton>
    </BottomSheet>

    <!-- 마이크 허용 안내: 브라우저 허용 창이 뜨기 전에 이유를 먼저 알린다. 차단돼 있으면 푸는 방법을 알린다 -->
    <BottomSheet v-model:open="micAskOpen" label="마이크 허용">
      <template v-if="micAsk === 'prompt'">
        <SheetHeader>말로 알려 주려면 마이크가 필요해요<template #description>아래 버튼을 누르면 브라우저가 마이크를 써도 되는지 물어봐요. "허용"을 눌러 주세요. 말한 내용은 입력창에 글자로 들어가고, 보내기는 직접 눌러요.</template></SheetHeader>
        <BaseButton block @click="allowMic">마이크 허용하기</BaseButton>
        <BaseButton variant="outline" block @click="micAskOpen = false">나중에</BaseButton>
      </template>
      <template v-else>
        <SheetHeader>마이크가 차단되어 있어요<template #description>주소창 왼쪽의 자물쇠(사이트 설정)에서 마이크를 "허용"으로 바꾼 뒤 마이크 버튼을 다시 눌러 주세요.</template></SheetHeader>
        <BaseButton block @click="micAskOpen = false">확인</BaseButton>
      </template>
    </BottomSheet>

    <!-- 담은 직후: 어디로 갈지 고른다. 닫으면 대화에 남는다 (상단 [내 장바구니] 는 없앴다. 실제 장바구니 /cart 는 여기 [장바구니로]) -->
    <BottomSheet v-model:open="committedOpen" label="장바구니에 담았어요">
      <SheetHeader>장바구니에 담았어요<template #description>{{ committedRows.length }}개 상품을 담았어요. {{ committedNote }}</template></SheetHeader>
      <NoticeBanner v-if="orderError" dot>{{ orderError }}</NoticeBanner>
      <BaseButton :loading="ordering" block :disabled="ordering || !committedRows.length" @click="payNow">바로 결제하기</BaseButton>
      <BaseButton variant="outline" block :disabled="ordering" to="/cart?from=ai-cart">장바구니로</BaseButton>
      <BaseButton variant="ghost" block :disabled="ordering" @click="committedOpen = false">계속 대화하기</BaseButton>
    </BottomSheet>

    <!-- 결제한 장바구니를 바꾸려 할 때: 같은 상품으로 새 장바구니를 꾸릴지 묻는다 -->
    <BottomSheet v-model:open="paidAskOpen" label="결제한 장바구니">
      <SheetHeader>이미 결제가 진행된 건이에요<template #description>결제한 장바구니는 바꿀 수 없어요. 같은 상품으로 새 장바구니를 꾸릴까요?</template></SheetHeader>
      <NoticeBanner v-if="paidAskError" dot>{{ paidAskError }}</NoticeBanner>
      <BaseButton :loading="copying" block @click="copyPaidDraft">예, 새 장바구니를 꾸릴게요</BaseButton>
      <BaseButton variant="outline" block :disabled="copying" @click="paidAskOpen = false">아니요</BaseButton>
    </BottomSheet>

    <BottomSheet v-model:open="startOverOpen" label="새 대화">
      <SheetHeader>새 대화를 시작할까요?<template #description>{{ draft ? '지금 꾸린 장바구니는 내역에 저장돼요. 대화 내용은 저장되지 않아요.' : '지금 대화 내용은 저장되지 않아요.' }}</template></SheetHeader>
      <BaseButton block @click="startOver">새 대화 시작</BaseButton>
      <BaseButton variant="outline" block @click="startOverOpen = false">취소</BaseButton>
    </BottomSheet>

  </PageLayout>
</template>

<style scoped>
.ai-cart {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.ai-cart__chips {
  justify-content: center;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.ai-cart__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.ai-cart__reason {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
}

.sheet__nav {
  display: flex;
  margin-left: calc(var(--space-3) * -1);
}

.sheet__status {
  margin: 0;
}

.sheet__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
}

.sheet__legend {
  margin-bottom: var(--space-2);
}
</style>
