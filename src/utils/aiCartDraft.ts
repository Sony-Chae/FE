/**
 * AI 장보기 초안 응답을 화면에 쓸 모양으로 바꾸는 함수들. 판단은 하지 않는다 — 서버가 준 칸·상품·문장을 이어 붙이기만 한다.
 * 필드 뜻은 docs(백엔드) ai-cart-draft-ui.md, 타입은 types/domain.ts 의 "AI 장보기".
 */
import type {
  DraftMissingSlot,
  CartAllergyCheckResponse,
  ChatActionResult,
  ChatPaymentResponse,
  DraftAlternative,
  DraftItemKind,
  DraftItemResponse,
  DraftMenuResponse,
  DraftRemovalReason,
  DraftResponse,
  IngredientCandidateResponse,
  SubstituteProductResponse,
} from '@/types/domain'
import { chargeFor } from './charge'

/** 지금 AI 장보기 대화 (브라우저 저장소). [새 대화]·로그아웃 때 지운다 */
export const AI_CART_CHAT_KEY = 'ai-cart-chat'

/** 칸 id 들 → "햄·소시지" (메뉴의 재료 이름) */
export const slotNames = (menu: DraftMenuResponse, slotIds: number[]) => {
  const names = new Map(menu.ingredients.map((i) => [i.slotId, i.ingredient]))
  return slotIds.map((id) => names.get(id)).filter((n): n is string => !!n)
}

/** 더 담을 수 있는 재료 = 안 담음·빼 달라고 함·집에 있음 칸 (취향·기본 조미료는 처음부터 안 담음) */
export const addableIngredients = (menu: DraftMenuResponse) =>
  menu.ingredients.filter((i) => i.state === 'OFF' || i.state === 'EXCLUDED' || i.state === 'HOME')

/* ---------- 빠진 재료 (못 찾음·알레르기·표시 없음·품절·직접 뺌을 한 곳에, 2026-12-21) ---------- */

/** 대화 답의 끝말 (같은 이유끼리 한 문장) */
const MISSING_SENTENCE: Partial<Record<DraftMissingSlot['status'], string>> = {
  OUT_OF_STOCK: '모두 품절이라 담지 않았어요.',
  ALL_EXCLUDED_BY_ALLERGY: '알레르기 성분이 든 상품뿐이라 담지 않았어요.',
  NEEDS_CONFIRMATION: '알레르기 표시가 없는 상품뿐이라 담지 않았어요. 표시가 없으면 없다고 장담할 수 없어서예요.',
}

/**
 * 빠진 재료의 이유 묶음 (2026-12-21). 같은 이유끼리 한 줄에 재료 이름을 모으고, 묶음마다 할 수 있는 일이 다르다:
 * 직접 뺌·집에 있음 → [+ 재료] 로 다시 담기, 알레르기 표시가 없음 → [재료 직접 고르기] (경고와 함께 표시 없는 상품 보기),
 * 상품이 없음·알레르기가 들어 있음·품절 → 담을 게 없어 이름만.
 * 취향 재료·기본 조미료(처음부터 안 담음)는 여기가 아니라 "추가해도 좋을 재료"
 */
export type MissingGroupKey = 'NO_PRODUCT' | 'ALLERGY' | 'UNCONFIRMED' | 'OUT_OF_STOCK' | 'REMOVED' | 'HOME'
export interface MissingGroup {
  key: MissingGroupKey
  label: string
  /** 이유 앞에 붙이는 아이콘 (BaseIcon 이름) */
  icon: 'box' | 'alert' | 'info' | 'clock' | 'minus' | 'home'
  /** ADD: [+ 재료] 다시 담기, CONFIRM: [재료 직접 고르기], null: 이름만 */
  action: 'ADD' | 'CONFIRM' | null
  items: { slotId: number; ingredient: string }[]
}
const MISSING_GROUPS: Omit<MissingGroup, 'items'>[] = [
  { key: 'NO_PRODUCT', label: '우리 마트에 상품이 없어요', icon: 'box', action: null },
  { key: 'ALLERGY', label: '알레르기 성분이 든 상품뿐이에요', icon: 'alert', action: null },
  { key: 'UNCONFIRMED', label: '알레르기 표시가 없어 확인 못 했어요', icon: 'info', action: 'CONFIRM' },
  { key: 'OUT_OF_STOCK', label: '모두 품절이에요', icon: 'clock', action: null },
  { key: 'REMOVED', label: '직접 뺐어요', icon: 'minus', action: 'ADD' },
  { key: 'HOME', label: '집에 있어요', icon: 'home', action: 'ADD' },
]
const groupOfStatus = (status: DraftMissingSlot['status']): MissingGroupKey =>
  status === 'ALL_EXCLUDED_BY_ALLERGY' ? 'ALLERGY' : status === 'NEEDS_CONFIRMATION' ? 'UNCONFIRMED' : status === 'OUT_OF_STOCK' ? 'OUT_OF_STOCK' : 'NO_PRODUCT'

/** 빠진 재료를 이유별로 (빈 묶음은 뺀다) */
export const missingGroups = (menu: DraftMenuResponse): MissingGroup[] => {
  const byKey = new Map<MissingGroupKey, MissingGroup['items']>()
  const push = (key: MissingGroupKey, slotId: number, ingredient: string) => byKey.set(key, [...(byKey.get(key) ?? []), { slotId, ingredient }])
  for (const m of menu.missingSlots ?? []) push(groupOfStatus(m.status), m.slotId, slotNames(menu, [m.slotId]).join(''))
  for (const i of menu.ingredients) {
    if (i.type === 'REQUIRED' && (i.state === 'OFF' || i.state === 'EXCLUDED')) push('REMOVED', i.slotId, i.ingredient)
    if (i.type === 'REQUIRED' && i.state === 'HOME') push('HOME', i.slotId, i.ingredient)
  }
  return MISSING_GROUPS.filter((g) => byKey.has(g.key)).map((g) => ({ ...g, items: byKey.get(g.key)! }))
}

/** 못 담은 칸을 이유별 문장으로 ("대파는 맞는 상품을 못 찾았어요. 설탕·후추는 알레르기 표시가 없는 상품뿐이라 …"). only 를 주면 그 칸만 */
export const missingSentences = (menus: DraftMenuResponse[], only?: Set<number>) => {
  const byText = new Map<string, string[]>()
  for (const menu of menus) {
    for (const m of menu.missingSlots ?? []) {
      if (only && !only.has(m.slotId)) continue
      const text = MISSING_SENTENCE[m.status] ?? '맞는 상품을 못 찾았어요.'
      byText.set(text, [...(byText.get(text) ?? []), ...slotNames(menu, [m.slotId])])
    }
  }
  return [...byText].map(([text, names]) => `${josa(names.join('·'), '은는')} ${text}`)
}

/**
 * "왜 이렇게 담았나요"에 쓸 문장. 다른 자리에 이미 보이는 것은 뺀다:
 * 뺀 상품(대화 답), 못 담은 재료(빠진 재료 줄), 취향 재료(추가해도 좋을 재료 칩)
 */
/** "왜 이렇게 담았나요" 문장 앞에 붙이는 아이콘 (BaseIcon 이름). 종류마다 하나 */
export const reasonIcon = (type: DraftResponse['notices'][number]['type']) =>
  (
    {
      PARTIAL: 'box',
      READY_MEAL: 'box',
      SIMILAR_DISH: 'search',
      CONTAINED: 'info',
      AT_HOME: 'home',
      EXCLUDED: 'minus',
      BASIC_SEASONING: 'check',
      LOW_CALORIE: 'sparkle',
    } as const
  )[type as 'PARTIAL'] ?? 'info'

export const reasonNotices = (draft: DraftResponse) =>
  draft.notices.filter((n) => !['REMOVED_PINNED', 'MISSING_INGREDIENT', 'PREFERENCE_OFF'].includes(n.type))

/** 모든 메뉴의 담긴 상품 */
export const allItems = (draft: DraftResponse) => draft.menus.flatMap((m) => m.items)

/** 담긴 상품 수·금액 (표시용 합. 실제 금액은 장바구니·주문서에서 서버가 계산한다) */
export const draftTotal = (draft: DraftResponse) => {
  const items = allItems(draft)
  return {
    count: items.length,
    amount: items.reduce((sum, i) => sum + i.salePrice * i.quantity, 0),
  }
}

/** 이 상품의 후보를 찾을 때 기준 칸. 덮는 칸이 없으면 null */
export const pivotSlot = (item: DraftItemResponse) => item.slotIds[0] ?? null

/** 재료 후보 → 상품 시트의 대신 담을 상품 (그 칸 하나만 덮는다) */
export const candidateAlternative = (c: IngredientCandidateResponse, slotId: number): DraftAlternative => ({
  ...c,
  kind: 'SINGLE',
  slotIds: [slotId],
  current: false,
})

/**
 * 대신하는 상품 → 상품 시트의 대신 담을 상품. 덮는 재료(menuIngredientId)를 이 초안의 칸으로 바꾼다.
 * 초안에 없는 재료만 덮으면(재료 목록이 다시 만들어진 경우) 고를 수 없으니 null.
 */
export const substituteAlternative = (
  s: SubstituteProductResponse,
  menu: DraftMenuResponse,
  kind: Exclude<DraftItemKind, 'SINGLE'>,
): DraftAlternative | null => {
  const slotIds = menu.ingredients
    .filter((i) => i.menuIngredientId !== null && s.coveredIngredientIds.includes(i.menuIngredientId))
    .map((i) => i.slotId)
  if (!slotIds.length) return null
  return {
    productId: s.productId,
    name: s.name,
    price: s.price,
    salePrice: s.salePrice,
    discountRate: s.discountRate,
    imageUrl: s.imageUrl,
    capacity: s.capacity,
    kcalPer100: s.kcalPer100,
    kind,
    slotIds,
    current: false,
  }
}

/* ---------- 대화 답 (코드가 만든다: ai-cart-plan.md "바뀐 내용과 이유는 코드가 말한다") ---------- */

const hasBatchim = (word: string) => {
  const code = word.trim().charCodeAt(word.trim().length - 1)
  if (code < 0xac00 || code > 0xd7a3) return false
  return (code - 0xac00) % 28 !== 0
}
/** ㄹ 받침 뒤에는 "으로" 대신 "로" */
const endsWithRieul = (word: string) => {
  const code = word.trim().charCodeAt(word.trim().length - 1)
  return code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 === 8
}
/** 단어 + 조사 ("김치" + 은는 → "김치는"). 한글이 아니면 받침 없음으로 본다 */
export const josa = (word: string, pair: '은는' | '을를' | '이가' | '으로') => {
  if (pair === '으로') return `${word}${hasBatchim(word) && !endsWithRieul(word) ? '으로' : '로'}`
  const [withB, withoutB] = pair === '은는' ? ['은', '는'] : pair === '을를' ? ['을', '를'] : ['이', '가']
  return `${word}${hasBatchim(word) ? withB : withoutB}`
}

/**
 * 대화 답의 모양: 한 일은 한 줄에 하나씩, 못 담았거나 뺀 사정은 빈 줄 뒤에 "· " 목록으로, 맺음말은 다시 빈 줄 뒤에.
 * 말풍선(ChatBubble)이 줄바꿈을 그대로 보여 준다. 문장은 화면이 만드니 LLM 토큰과 무관하다 (2026-12-22: 줄글이라 안 읽힌다는 피드백)
 */
export const replyLayout = (main: string[], notes: string[] = [], tail: string[] = []) =>
  [main.join('\n'), notes.map((n) => `· ${n}`).join('\n'), tail.join('\n')].filter(Boolean).join('\n\n')

/** 첫 장바구니 요약: "부대찌개 장바구니를 꾸렸어요. 6개 · 63,910원이에요. … 대파는 맞는 상품을 못 찾았어요." (못 담은 이유는 끝에) */
export const firstReply = (draft: DraftResponse, won: (n: number) => string) => {
  const { count, amount } = draftTotal(draft)
  const menus = draft.menus.map((m) => m.menuName).join('·')
  const notes = draft.notices.filter((n) => n.type === 'AT_HOME' || n.type === 'EXCLUDED').map((n) => n.text) // 요리와 함께 말한 조건 (집에 있음·빼기)
  notes.push(...missingSentences(draft.menus))
  const readyMeals = draft.menus.reduce((n, m) => n + m.readyMeals.length, 0)
  const tail = readyMeals ? [`완제품도 ${readyMeals}개 있어요. [완제품 살펴보기]에서 담을 수 있어요.`] : []
  tail.push('바꾸고 싶은 게 있으면 말씀해 주세요.')
  return replyLayout([`${menus} 장바구니를 꾸렸어요.`, `${count}개 · ${won(amount)}이에요.`], notes, tail)
}

/**
 * 장바구니 전체를 다시 꾸린 뒤의 한 줄 답 (재료별로 담기·완제품으로·처음 추천으로).
 * head 는 첫 문장 ("재료별로 담았어요"), 못 찾은 재료가 있으면 덧붙인다
 */
export const rebuiltReply = (head: string, after: DraftResponse, won: (n: number) => string) => {
  const { count, amount } = draftTotal(after)
  return replyLayout([head, `${count}개 · ${won(amount)}이에요.`], [...missingSentences(after.menus), ...removalSentences(after)])
}

const REMOVED_TEXT: Record<Exclude<DraftRemovalReason, 'SWAPPED' | 'REBUILT'>, string> = {
  REQUESTED: '뺐어요',
  ALLERGY: '알레르기 성분이 있어 뺐어요',
  UNCONFIRMED: '알레르기 표시가 없어 확인할 수 없어서 뺐어요',
  OUT_OF_STOCK: '품절이라 뺐어요',
  DIY: '직접 하실 재료가 들어 있어 뺐어요',
}

/** 서버가 뺀 상품을 이유별 문장으로 (사용자가 직접 뺀 것 제외 — 그건 답 앞에서 말한다). 답의 마지막에 둔다 */
const removalSentences = (after: DraftResponse, nameOf?: (id: number, fallback: string | null) => string) =>
  (['ALLERGY', 'UNCONFIRMED', 'OUT_OF_STOCK', 'DIY'] as const).flatMap((reason) => {
    const names = (after.removedItems ?? []).filter((r) => r.reason === reason).map((r) => (nameOf ? nameOf(r.productId, r.name) : (r.name ?? '상품')))
    return names.length ? [`${josa(names.join(', '), '은는')} ${REMOVED_TEXT[reason]}.`] : []
  })

/**
 * 바꾸기 답: 무엇 → 무엇, 왜 뺐는지 (서버 removedItems.reason), 빈 칸을 채운 상품, 빠진 재료.
 * 겹친 재료는 바꾸기 전 확인에서 고르므로 여기서 말하지 않는다.
 * 바뀐 게 없으면 null. criterion 은 후보 화면에서 고른 정렬 ("가격 낮은 순")
 */
export const changeReply = (before: DraftResponse, after: DraftResponse, criterion?: string) => {
  const beforeItems = new Map(allItems(before).map((i) => [i.productId, i]))
  const name = (id: number, fallback: string | null) => beforeItems.get(id)?.name ?? fallback ?? '상품'
  const lines: string[] = []
  const removed = after.removedItems ?? []
  const added = after.menus.flatMap((m) => m.items.filter((i) => (after.addedProductIds ?? []).includes(i.productId)).map((i) => ({ menu: m, item: i })))

  if (removed.some((r) => r.reason === 'REBUILT')) {
    const { count } = draftTotal(after)
    lines.push(`장바구니를 다시 꾸렸어요. 지금 ${count}개예요.`)
  }
  const swapped = removed.filter((r) => r.reason === 'SWAPPED').map((r) => name(r.productId, r.name))
  const picked = added.filter((a) => a.item.pinned)
  if (picked.length) {
    const to = picked.map((a) => a.item.name).join(' + ')
    const by = criterion ? ` (${criterion} 기준)` : ''
    lines.push(swapped.length ? `${josa(swapped.join(' + '), '을를')} ${josa(to, '으로')} 바꿨어요${by}.` : `${josa(to, '을를')} 담았어요${by}.`)
  }
  const requested = removed.filter((r) => r.reason === 'REQUESTED').map((r) => name(r.productId, r.name))
  if (requested.length) lines.push(`${josa(requested.join(', '), '을를')} ${REMOVED_TEXT.REQUESTED}.`)
  if (!removed.some((r) => r.reason === 'REBUILT')) {
    for (const { menu, item } of added.filter((a) => !a.item.pinned)) {
      const ing = slotNames(menu, item.slotIds).join('·')
      lines.push(picked.length || removed.length ? `${josa(ing, '은는')} ${josa(item.name, '으로')} 따로 채웠어요.` : `${josa(item.name, '을를')} 담았어요.`)
    }
  }
  // 이번에 빠진 필수 재료 (바꾸기·빼기로 아무 상품도 안 덮게 된 칸)
  const beforeState = new Map(before.menus.flatMap((m) => m.ingredients.map((i) => [i.slotId, i.state])))
  const newlyOff = after.menus.flatMap((m) =>
    m.ingredients
      .filter((i) => i.type === 'REQUIRED' && i.state === 'OFF' && !['OFF', 'EXCLUDED'].includes(beforeState.get(i.slotId) ?? ''))
      .map((i) => i.ingredient),
  )
  if (newlyOff.length) lines.push(`${josa(newlyOff.join('·'), '은는')} 빠진 재료에 두었어요. 필요하면 장바구니에서 다시 담아 주세요.`)
  // 끝에: 이번에 새로 못 담게 된 재료 (+ 칩으로 넣었는데 상품이 없는 경우도) 와 서버가 뺀 상품의 이유
  const beforeMissing = new Set(before.menus.flatMap((m) => m.uncoveredSlotIds))
  const notes = [
    ...missingSentences(after.menus, new Set(after.menus.flatMap((m) => m.uncoveredSlotIds).filter((id) => !beforeMissing.has(id)))),
    ...removalSentences(after, name),
  ]
  return lines.length || notes.length ? replyLayout(lines, notes) : null
}

/* ---------- 후보 화면 기준 칩 (정렬은 코드: ai-cart-plan.md 4절) ---------- */

/**
 * 후보 정렬 기준 (2026-12-22): 가격 · 할인 · 용량 · 함량. 같은 칩을 다시 누르면 낮은 순 ↔ 높은 순.
 * 할인은 할인 중인 상품만 남긴다. 쿠폰은 대분류마다 주문 전체에 붙어 상품끼리 차이가 없어 기준에 넣지 않았다.
 * 열량은 기준에서 뺐다 (상품 줄의 100g당 열량 표시는 그대로)
 */
export type CandidateSortKey = 'PRICE' | 'DISCOUNT' | 'CAPACITY' | 'RATIO'
export interface CandidateSort {
  key: CandidateSortKey
  /** true = 높은 순 */
  desc: boolean
}
export const CANDIDATE_SORT_NAME: Record<CandidateSortKey, string> = {
  PRICE: '가격',
  DISCOUNT: '할인율',
  CAPACITY: '용량',
  RATIO: '함량',
}
/** 처음 누를 때 방향: 가격은 낮은 순, 나머지는 높은 순 */
export const CANDIDATE_SORT_FIRST_DESC: Record<CandidateSortKey, boolean> = {
  PRICE: false,
  DISCOUNT: true,
  CAPACITY: true,
  RATIO: true,
}
/** "가격 낮은 순" */
export const candidateSortLabel = (sort: CandidateSort) => `${CANDIDATE_SORT_NAME[sort.key]} ${sort.desc ? '높은' : '낮은'} 순`

/** "800g(20g×40개)" → 800, "1kg" → 1000, "580g*2" → 1160, "310mL" → 310. 못 읽으면 null (g 과 ml 은 같은 수로 본다) */
export const capacityAmount = (capacity: string | null) => {
  if (!capacity) return null
  const m = /([\d.,]+)\s*(kg|g|ml|l)(?:\s*[*x×]\s*(\d+))?/i.exec(capacity)
  if (!m) return null
  const value = Number(m[1]!.replace(/,/g, ''))
  if (!Number.isFinite(value)) return null
  const unit = m[2]!.toLowerCase()
  const scale = unit === 'kg' || unit === 'l' ? 1000 : 1
  return value * scale * (m[3] ? Number(m[3]) : 1)
}

/** 기준 칩으로 거르고 정렬한다. 같으면 서버가 준 순서(기본 추천 순)를 지킨다 */
export const sortAlternatives = (list: DraftAlternative[], sort: CandidateSort | null) => {
  if (!sort) return list
  const indexed = list.map((a, i) => ({ a, i }))
  const by = (key: (a: DraftAlternative) => number | null, desc: boolean) =>
    indexed
      .filter(({ a }) => key(a) !== null)
      .sort((x, y) => (desc ? key(y.a)! - key(x.a)! : key(x.a)! - key(y.a)!) || x.i - y.i)
      .map(({ a }) => a)
  switch (sort.key) {
    case 'PRICE':
      return by((a) => a.salePrice, sort.desc)
    case 'DISCOUNT':
      return by((a) => (a.discountRate && a.discountRate > 0 ? a.discountRate : null), sort.desc)
    case 'CAPACITY':
      return by((a) => capacityAmount(a.capacity), sort.desc)
    case 'RATIO':
      return by((a) => a.mainIngredientRatio ?? null, sort.desc)
  }
}

/* ---------- 바꾸기 전 확인 (원래 상품이 덮던 재료 중 새 상품이 안 덮는 재료) ---------- */

/** 바꾼 뒤에도 남는데 새 상품과 같은 재료를 대신하는 상품 */
export interface SwapOverlap {
  productId: number
  name: string
  salePrice: number
  /** 겹치는 재료 이름 */
  shared: string[]
  /** 새 상품이 이 상품의 재료를 전부 대신해서, 빼도 빠지는 재료가 없다 ([빼기] 를 보인다) */
  removable: boolean
}

export interface SwapPreview {
  /** 빠지는 상품 이름 */
  from: string
  to: string
  /** 빠지는 상품 판매가 합 − 새 상품 판매가 (겹친 상품 빼기는 따로) */
  priceDelta: number
  /** 빠지는 재료 (서버가 채우지 않고 "빠진 재료"로 둔다) */
  lost: DraftMenuResponse['ingredients']
  /** 새 상품에 더 들어 있는 재료 */
  gained: string[]
  overlaps: SwapOverlap[]
}

/**
 * 고른 상품으로 바꾸면 무엇이 달라지는지 미리 계산한다. 서버 PIN 과 같은 규칙:
 * 지금 상품 + 새 상품과 겹치는 고정 상품 + 보낼 칸(pivot)을 덮는 자동 상품이 빠지고,
 * 그 상품들이 덮던 칸 중 아무것도 안 덮게 되는 칸이 빠진다. 남는 상품 중 새 상품과 겹치는 것은 overlaps
 */
export const swapPreview = (
  menu: DraftMenuResponse,
  current: DraftItemResponse,
  picked: DraftAlternative,
  pivotSlotId: number,
): SwapPreview => {
  const removed = menu.items.filter(
    (i) =>
      i.productId !== picked.productId &&
      (i.productId === current.productId ||
        (i.pinned && i.slotIds.some((id) => picked.slotIds.includes(id))) ||
        (!i.pinned && i.slotIds.includes(pivotSlotId))),
  )
  const removedIds = new Set(removed.map((i) => i.productId))
  const remaining = menu.items.filter((i) => !removedIds.has(i.productId) && i.productId !== picked.productId)
  const covered = new Set([...picked.slotIds, ...remaining.flatMap((i) => i.slotIds)])
  const lostIds = new Set(removed.flatMap((i) => i.slotIds).filter((id) => !covered.has(id)))
  const removedSlots = new Set(removed.flatMap((i) => i.slotIds))
  return {
    from: removed.map((i) => i.name).join(' + '),
    to: picked.name,
    priceDelta: removed.reduce((sum, i) => sum + i.salePrice * i.quantity, 0) - picked.salePrice,
    lost: menu.ingredients.filter((i) => lostIds.has(i.slotId)),
    gained: slotNames(menu, picked.slotIds.filter((id) => !removedSlots.has(id))),
    overlaps: remaining
      .map((i) => ({ item: i, shared: i.slotIds.filter((id) => picked.slotIds.includes(id)) }))
      .filter(({ shared }) => shared.length)
      .map(({ item, shared }) => ({
        productId: item.productId,
        name: item.name,
        salePrice: item.salePrice * item.quantity,
        shared: slotNames(menu, shared),
        removable: item.slotIds.every((id) => picked.slotIds.includes(id)),
      })),
  }
}

/* ---------- 대화 동작 답 (LLM 은 동작만 고르고, 문장은 여기서 만든다) ---------- */

const readyMealOf = (draft: DraftResponse | null) => draft?.menus.flatMap((m) => m.items).find((i) => i.kind === 'READY_MEAL')

/**
 * 대화 동작 결과마다 한 문장 (적용함 · 이미 그런 것 · 못 찾은 것). 물어볼 것은 {@link chatQuestion}, 다른 상품 보기·다른 요리는
 * 화면이 따로 처리한다. after 는 적용 뒤 초안 (안 바꿨으면 null)
 */
export const chatActionLines = (actions: ChatActionResult[], before: DraftResponse, _after: DraftResponse | null) => {
  const lines: string[] = []
  for (const a of actions) {
    const t = a.targets.join('·')
    const m = a.missing.join('·')
    const applied = a.status === 'APPLIED'
    const unchanged = a.status === 'UNCHANGED'
    switch (a.type) {
      case 'EXCLUDE':
        if (applied) lines.push(`${josa(t, '을를')} 뺐어요.`)
        if (unchanged) lines.push(`${josa(t, '은는')} 이미 빠져 있어요.`)
        break
      case 'HAVE':
        if (applied) lines.push(`${josa(t, '은는')} 집에 있다고 하셔서 뺐어요.`)
        if (unchanged) lines.push(`${josa(t, '은는')} 이미 집에 있는 걸로 돼 있어요.`)
        break
      case 'INCLUDE':
        if (applied) lines.push(`${josa(t, '을를')} 담았어요.`)
        if (unchanged) lines.push(`${josa(t, '은는')} 이미 담겨 있어요.`)
        if (a.status === 'NO_PRODUCT') lines.push(`${josa(t, '은는')} 맞는 상품을 못 찾았어요. 빠진 재료에 뒀어요.`)
        break
      case 'READY_MEAL': {
        // 완제품은 자동으로 바꾸지 않는다 (2026-12-21). 있으면 화면이 완제품 목록을 연다 — 여기서는 안내만
        const count = before.menus.reduce((n, m) => n + m.readyMeals.length, 0)
        const readyMeal = readyMealOf(before)
        if (readyMeal) lines.push(`완제품 ${josa(readyMeal.name, '이가')} 이미 담겨 있어요.`)
        lines.push(count ? '완제품은 재료를 그대로 두고 따로 더 담아요. 목록에서 골라 [담기]를 눌러 주세요.' : '이 요리는 담을 수 있는 완제품이 없어요.')
        break
      }
      case 'COOK_MYSELF':
        if (applied) lines.push('완제품을 뺐어요. 재료는 그대로예요.')
        if (unchanged) lines.push('지금 장바구니에는 완제품이 없어요. 이미 재료로 담겨 있어요.')
        break
      case 'RESET':
        if (applied) lines.push('처음 추천으로 되돌렸어요.')
        break
      case 'LOW_CALORIE':
        if (applied) lines.push('다이어트 중이시군요. 같은 재료의 상품 중 100g당 열량 표시가 낮은 쪽으로 다시 골랐어요. 열량 표시가 없는 상품은 비교하지 못했어요.')
        if (unchanged) lines.push('이미 열량이 낮은 쪽으로 고르고 있어요.')
        break
      case 'NORMAL_CALORIE':
        if (applied) lines.push('열량은 따지지 않고 원래 추천으로 다시 골랐어요.')
        if (unchanged) lines.push('지금도 열량은 따지지 않고 있어요.')
        break
      case 'ALLERGY':
        if (applied) lines.push(`${t} 알레르기를 추가했어요. ${josa(t, '이가')} 든 상품은 뺐어요.`)
        if (unchanged) lines.push(`${t} 알레르기는 이미 걸러 내고 있어요.`)
        if (m) lines.push(`${josa(m, '은는')} 거를 수 있는 알레르기 목록에 없어서 걸러 낼 수 없어요.`)
        break
      case 'ALTERNATIVES':
        if (a.status === 'INFO' && a.slotId === null) lines.push('바꾸고 싶은 상품의 ↻를 누르면 다른 상품을 볼 수 있어요.')
        break
      case 'BY_INGREDIENT':
        if (a.status === 'INFO' && a.slotId === null) lines.push('묶음 상품의 ↻를 누르고 [재료별로 보기]에서 재료마다 따로 고를 수 있어요.')
        break
      case 'PAY':
        break
      case 'UNSUPPORTED':
        lines.push('그 요청은 아직 못 해요. 재료 넣기·빼기, 다른 상품 보기는 말로 할 수 있어요.')
        break
      case 'NEW_MENU':
        break
    }
    const onIngredient = a.type === 'EXCLUDE' || a.type === 'HAVE' || a.type === 'INCLUDE' || a.type === 'ALTERNATIVES' || a.type === 'BY_INGREDIENT'
    if (onIngredient && m) lines.push(`${josa(m, '은는')} 지금 장바구니 재료에 없어요.`)
  }
  return lines
}

/**
 * 확인 질문. 재료만 넣고 빼면 담긴 상품은 그대로 두고 그 재료만 바뀌니 "…를 넣을까요?",
 * 완제품으로·직접 요리로·처음 추천으로처럼 전체를 다시 꾸릴 때만 "… 장바구니를 다시 꾸릴까요?" (2026-12-21)
 */
export const chatQuestion = (actions: ChatActionResult[], pinnedCount: number) => {
  const proposed = actions.filter((a) => a.status === 'PROPOSED')
  if (proposed.some((a) => a.type === 'READY_MEAL') && pinnedCount > 0) {
    return `완제품으로 바꾸면 직접 고른 ${pinnedCount}개도 빠지고 완제품 하나로 다시 꾸려요. 그래도 바꿀까요?`
  }
  const parts = proposed.flatMap((a) => {
    const t = a.targets.join('·')
    if (a.type === 'EXCLUDE') return [`${josa(t, '을를')} 빼고`]
    if (a.type === 'HAVE') return [`${josa(t, '은는')} 집에 있는 걸로 하고`]
    if (a.type === 'INCLUDE') return [`${josa(t, '을를')} 넣고`]
    if (a.type === 'READY_MEAL') return ['완제품으로 바꿔서']
    if (a.type === 'COOK_MYSELF') return ['완제품을 빼고']
    if (a.type === 'RESET') return ['처음 추천으로 되돌리고']
    return []
  })
  const rebuilds = proposed.some((a) => a.type === 'READY_MEAL' || a.type === 'COOK_MYSELF' || a.type === 'RESET')
  if (rebuilds) return `${parts.join(' ')} 장바구니를 다시 꾸릴까요?`
  // "참치캔·햄을 넣고" → "참치캔·햄을 넣을까요?" (여러 개면 앞은 그대로 잇고 마지막만 묻는 말로)
  const ask = (part: string) => part.replace(/빼고$/, '뺄까요?').replace(/넣고$/, '넣을까요?').replace(/하고$/, '할까요?')
  return [...parts.slice(0, -1), ask(parts[parts.length - 1] ?? '')].join(' ')
}

/**
 * 결제 안내: "지갑에 1,000원 있어요. 결제하려면 25,000원(상품 22,000원 + 배송비 3,000원)이 필요해요. …"
 * 금액은 서버가 계산한 값 그대로 (쿠폰 전). 실제 금액은 주문서
 */
export const chatPaymentText = (p: ChatPaymentResponse, format: (n: number) => string) =>
  [
    `지갑에 ${format(p.balance)} 있어요.`,
    `결제하려면 ${format(p.totalAmount)}(상품 ${format(p.itemsAmount)} + 배송비 ${format(p.shippingFee)})이 필요해요.`,
    p.shortfall > 0 ? `${format(p.shortfall)}이 모자라서 주문서에서 ${format(chargeFor(p.shortfall))}을 충전한 뒤 결제해요. 충전은 만원 단위라 남는 돈은 잔액에 쌓여요.` : '잔액으로 바로 결제할 수 있어요.',
    '쿠폰은 주문서에서 고를 수 있어요. 장바구니에 담고 주문서로 갈까요?',
  ].filter(Boolean).join('\n')

/* ---------- 내 장바구니 알레르기 검사 (GET /api/ai-cart/cart-check) ---------- */

/**
 * 검사 결과를 채소니 말로: 기준 → 들어 있는 상품(근거) → 표시가 없어 확인할 상품 → 바꾸는 곳.
 * 저장한 알레르기가 없거나 장바구니가 비면 null (화면이 따로 안내한다). 들어 있는 상품은 답 아래 [빼기] 로 뺀다
 */
export const cartCheckText = (result: CartAllergyCheckResponse) => {
  if (!result.allergens.length || !result.items.length) return null
  const present = result.items.filter((i) => i.verdict === 'PRESENT')
  const unconfirmed = result.items.filter((i) => i.verdict === 'UNCONFIRMED')
  const lines = [`${result.allergens.join('·')} 기준으로 장바구니 상품 ${result.items.length}개를 봤어요.`]
  if (present.length) {
    const named = present.map((i) => {
      const hits = i.matches.map((m) => (m.source === 'RAW' ? `${m.allergen}(원재료)` : m.allergen)).join('·')
      return `${i.productName}에 ${hits}`
    })
    lines.push(`${josa(named.join(', '), '이가')} 들어 있어요.`)
  }
  if (unconfirmed.length) {
    lines.push(`${josa(unconfirmed.map((i) => i.productName).join(', '), '은는')} 알레르기 표시가 없어 직접 확인해 주세요.`)
  }
  if (!present.length && !unconfirmed.length) lines.push('걸리는 상품이 없어요.')
  else if (present.length) lines.push('아래 버튼으로 장바구니에서 뺄 수 있어요.')
  return lines.join('\n')
}
