/**
 * AI 장보기 API (모두 로그인 필요). 경로는 endpoints.ts, 응답 타입은 types/domain.ts.
 *
 * - 초안 만들기는 문장 해석(LLM)과 상품 찾기를 기다리므로 기본 10초보다 길게 기다린다.
 *   처음 보는 메뉴면 서버가 기다리지 않고 PREPARING 으로 돌려주고, 끝나면 알림(AI_CART_DRAFT_READY)을 보낸다.
 * - 내역은 백엔드에 아직 없다. 목업을 돌려주고, 경로·규칙은 제안값이다 (docs/screen-map.md).
 * - 후보·대신하는 상품의 allergies 는 초안에 적용한 알레르기 이름을 보낸다. 비우면 "알레르기 없이"(allergies=)다.
 *   안 보내면 서버가 내 정보의 알레르기를 쓰므로 "이번 장보기에만" 바꾼 초안과 어긋난다.
 */
import { API } from './endpoints'
import { http } from './http'
import type {
  CartAllergyCheckResponse,
  AllergensResponse,
  CartResponse,
  ChatReplyResponse,
  CursorPage,
  DraftChange,
  DraftCreateResponse,
  DraftHistoryItem,
  DraftResponse,
  IngredientCandidatesResponse,
  SubstitutesResponse,
  UserAllergensResponse,
} from '@/types/domain'

const LLM_TIMEOUT = 30_000

/** 문장으로 초안을 만든다 (201). 422 NO_MENU·NO_INGREDIENTS, 503 LLM */
export const createDraft = async (message: string) =>
  (await http.post<DraftCreateResponse>(API.aiCart.drafts, { message }, { timeout: LLM_TIMEOUT })).data

/** 담았거나 없는 초안은 404 AICART404-DRAFT */
export const fetchDraft = async (draftId: number) => (await http.get<DraftResponse>(API.aiCart.draft(draftId))).data

/**
 * 바꾸기. changes 를 순서대로 적용하고 한 번만 다시 계산한다.
 * version 이 그 사이 바뀌었으면 409 AICART409-DRAFT_VERSION, 준비 중·실패 초안은 409 AICART409-DRAFT_NOT_READY
 */
export const updateDraft = async (draftId: number, version: number, changes: DraftChange[]) =>
  (await http.patch<DraftResponse>(API.aiCart.draft(draftId), { version, changes }, { timeout: LLM_TIMEOUT })).data

/**
 * 대화 한 마디. LLM 이 분류하고 서버가 PATCH 와 같은 규칙으로 바꾼다 (완제품으로·직접 요리로·처음 추천으로).
 * 다른 요리·그 밖의 말은 바꾸지 않는다. 409·503 은 updateDraft 와 같다
 */
export const sendChatMessage = async (draftId: number, version: number, message: string) =>
  (await http.post<ChatReplyResponse>(API.aiCart.messages(draftId), { version, message }, { timeout: LLM_TIMEOUT })).data

/**
 * 장바구니에 담기. 성공하면 장바구니 전체가 온다. 담은 뒤에도 초안은 고치고 다시 담을 수 있다.
 * mode: 장바구니에 같은 요리로 담아 둔 상품이 있을 때 — ADD 는 그대로 두고 더 담고, REPLACE 는 그 상품을 빼고 이 초안으로 바꾼다
 */
export const commitDraft = async (draftId: number, version: number, mode: 'ADD' | 'REPLACE' = 'ADD') =>
  (await http.post<CartResponse>(API.aiCart.commit(draftId), { version, mode })).data

/**
 * 복제 (201). 같은 메뉴·재료 상태·담긴 상품·알레르기로 새 초안(작성 중)을 만든다. LLM 을 부르지 않는다.
 * 결제한 초안은 바꿀 수 없어 복제본에서 고친다. 404 AICART404-DRAFT, 409 AICART409-DRAFT_NOT_READY
 */
export const copyDraft = async (draftId: number) => (await http.post<DraftResponse>(API.aiCart.copy(draftId))).data

/**
 * 내역에서 지우기 (작성 중·담은 초안). 지운 초안은 내역·조회에 나오지 않는다. 이미 장바구니에 담은 상품은 그대로다.
 * 404 AICART404-DRAFT: 없거나 준비 중·이미 지운 초안
 */
export const deleteDraft = async (draftId: number) => {
  await http.delete(API.aiCart.draft(draftId))
}

/** (알레르기) 고를 수 있는 23종과 묶음 */
export const fetchAllergens = async () => (await http.get<AllergensResponse>(API.allergens)).data

/** (알레르기) 내 정보의 알레르기 */
export const fetchMyAllergens = async () => (await http.get<UserAllergensResponse>(API.myAllergens)).data

/** (알레르기) 내 정보에 저장. 보낸 목록으로 통째로 바뀐다 */
export const saveMyAllergens = async (allergenIds: number[]) =>
  (await http.put<UserAllergensResponse>(API.myAllergens, { allergenIds })).data

/** (건강 정보) 다이어트 중인지. 저장한 적 없으면 false. 켜 두면 새 AI 장보기가 열량 낮게로 시작한다 */
export const fetchMyDiet = async () => (await http.get<{ lowCalorie: boolean }>(API.myDiet)).data.lowCalorie

/** (건강 정보) 다이어트 중 켜기·끄기. 이미 만든 장바구니는 바뀌지 않는다 */
export const saveMyDiet = async (lowCalorie: boolean) =>
  (await http.put<{ lowCalorie: boolean }>(API.myDiet, { lowCalorie })).data.lowCalorie

/** allergies 를 빈 목록이어도 꼭 보낸다 (안 보내면 서버가 내 정보의 알레르기를 쓴다). 배열은 같은 이름을 반복한다 */
const allergyParams = (allergies: string[]) => {
  const params = new URLSearchParams()
  if (allergies.length) allergies.forEach((a) => params.append('allergies', a))
  else params.append('allergies', '')
  return params
}

/**
 * 재료 하나의 후보. 아직 판정하지 않은 재료면 서버가 그 자리에서 판정해 1~2초 걸릴 수 있다.
 * excludeProductIds: 이미 보여 준 상품 (지금 담긴 상품). cursor: 직전 응답의 candidates.nextCursor (후보 더 보기)
 */
export const fetchIngredientCandidates = async (
  menuIngredientId: number,
  allergies: string[],
  excludeProductIds: number[] = [],
  size = 10,
  cursor: string | null = null,
  /** true 면 알레르기 표시가 없어 "확인 필요" 로 뺀 상품만 ([재료 직접 고르기]) */
  unlabeledOnly = false,
) => {
  const params = allergyParams(allergies)
  excludeProductIds.forEach((id) => params.append('excludeProductIds', String(id)))
  params.append('size', String(size))
  if (cursor) params.append('cursor', cursor)
  if (unlabeledOnly) params.append('unlabeledOnly', 'true')
  return (await http.get<IngredientCandidatesResponse>(API.aiCart.candidates(menuIngredientId), { params, timeout: LLM_TIMEOUT })).data
}

/** 메뉴의 재료를 대신하는 완제품·묶음 */
export const fetchSubstitutes = async (menu: string, allergies: string[]) => {
  const params = allergyParams(allergies)
  params.append('menu', menu)
  return (await http.get<SubstitutesResponse>(API.aiCart.substitutes, { params, timeout: LLM_TIMEOUT })).data
}

/** 내역: 내 초안 최신순 (준비 중·작성 중·담음) */
export const fetchDraftHistory = async (cursor?: string): Promise<CursorPage<DraftHistoryItem>> =>
  (await http.get<CursorPage<DraftHistoryItem>>(API.aiCart.drafts, { params: { cursor, size: 20 } })).data

/** 내 장바구니를 저장한 알레르기로 검사 (판정·근거만, 바꾸기 없음) */
/** cartItemIds 를 주면 그 상품만 (없으면 전부), allergenIds 를 주면 내 정보 대신 그 알레르기로 (저장하지 않는다) */
export const checkCartAllergies = async (cartItemIds?: number[], allergenIds?: number[]) =>
  (
    await http.get<CartAllergyCheckResponse>(API.aiCart.cartCheck, {
      params: {
        cartItemIds: cartItemIds?.length ? cartItemIds.join(',') : undefined,
        allergenIds: allergenIds?.length ? allergenIds.join(',') : undefined,
      },
    })
  ).data
