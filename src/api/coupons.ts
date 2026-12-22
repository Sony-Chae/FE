/** 쿠폰 API + 응답 → 화면 타입 변환 */
import { API } from './endpoints'
import { http, toApiError } from './http'
import { fetchCategories } from './products'
import { kstHour, kstMonthDay, secondsFromNow, won, wonShort } from '@/utils/format'
import type {
  Coupon,
  CouponClaimStatus,
  CouponIssueStatus,
  CouponPromo,
  CouponResponse,
  CouponStatus,
  CouponStockResponse,
  CursorPage,
  MyCouponResponse,
  TodayCouponResponse,
} from '@/types/domain'

/** 받기 화면의 쿠폰 한 장: 표시 내용 + 버튼 상태 */
export interface ClaimableCoupon {
  promo: CouponPromo
  status: CouponClaimStatus
  /** 적용 대상 대분류. null이면 전체 상품 */
  categoryId: number | null
  /** 대상 상품 합계가 이 금액 이상이어야 쓸 수 있다 */
  minOrderAmount: number
}

const CLAIM_STATUS: Record<CouponIssueStatus, CouponClaimStatus> = {
  SCHEDULED: 'upcoming',
  OPEN: 'available',
  SOLD_OUT: 'soldOut',
  CLOSED: 'closed',
}

const fromToday = (c: TodayCouponResponse): ClaimableCoupon => ({
  categoryId: c.categoryId,
  minOrderAmount: c.minOrderAmount,
  status: c.issued ? 'already' : CLAIM_STATUS[c.status],
  promo: {
    id: c.couponId,
    tag: c.status === 'SCHEDULED' ? `${kstHour(c.opensAt)}시 오픈` : `${kstHour(c.opensAt)}시 쿠폰`,
    title: `${c.categoryName}\n${won(c.discountAmount)} 할인`,
    amount: c.discountAmount,
    condition: `${c.categoryName} ${wonShort(c.minOrderAmount)} 이상`,
    endsAt: secondsFromNow(c.status === 'SCHEDULED' ? c.secondsUntilOpen : c.secondsUntilClose),
    remaining: c.remainingQuantity,
    total: c.totalQuantity,
  },
})

/** 회차가 아닌 특별 쿠폰 (전체 상품). 목록 API에는 남은 초(마감)와 내 발급 여부가 없다 */
const fromSpecial = (c: CouponResponse): ClaimableCoupon => ({
  categoryId: c.categoryId,
  minOrderAmount: c.minOrderAmount,
  status: CLAIM_STATUS[c.status],
  promo: {
    id: c.couponId,
    tag: c.name,
    title: `전체 상품\n${won(c.discountAmount)} 할인`,
    amount: c.discountAmount,
    condition: `전체 상품 ${wonShort(c.minOrderAmount)} 이상`,
    endsAt:
      c.status === 'SCHEDULED' ? secondsFromNow(c.secondsUntilOpen) : c.closesAt ? `${c.closesAt}+09:00` : undefined,
    remaining: c.remainingQuantity,
    total: c.totalQuantity,
  },
})

/** 빈 목록을 받았을 때 다시 물어보기까지 기다리는 시간 */
const EMPTY_RETRY_MS = 3_000

/**
 * 오늘의 회차. 서버는 자정에 그날 회차를 만든다. 20시 쿠폰이 마감되는 자정에 바로 부르면
 * 아직 만들기 전이라 빈 목록이 올 수 있어서, 비어 있으면 잠시 뒤 한 번 더 확인한다.
 */
const getToday = async () => {
  const request = async () => (await http.get<{ coupons: TodayCouponResponse[] }>(API.coupons.today)).data.coupons
  const coupons = await request()
  if (coupons.length) return coupons
  await new Promise((resolve) => setTimeout(resolve, EMPTY_RETRY_MS))
  return request()
}

/** 오늘의 회차 쿠폰 (12·14·16·20시). 마감·소진된 회차도 온다 */
export const fetchTodayCoupons = async () => (await getToday()).map(fromToday)

/** 아직 열리지 않은 오늘의 회차 */
export interface CouponOpening {
  /** 오픈 시 (12·14·16·20) */
  hour: number
  /** 오픈 시각(ms). 서버가 준 남은 초로 계산해서 기기 시계가 틀려도 맞다 */
  opensAt: number
}

/** 오늘 남은 회차의 오픈 시각 (빠른 순). 오픈 알림용 */
export const fetchCouponOpenings = async (): Promise<CouponOpening[]> =>
  (await getToday())
    .filter((c) => c.status === 'SCHEDULED')
    .map((c) => ({ hour: kstHour(c.opensAt), opensAt: Date.now() + c.secondsUntilOpen * 1000 }))
    .sort((a, b) => a.opensAt - b.opensAt)

/**
 * 이 쿠폰들 중 내가 받은 것의 id (쓴 것·기한 지난 것 포함).
 * 내 쿠폰은 최신순이므로, 가장 먼저 열린 쿠폰의 오픈 시각보다 앞선 기록이 나오면 더 볼 필요가 없다.
 */
const fetchIssuedIds = async (coupons: CouponResponse[]) => {
  const left = new Set(coupons.map((c) => c.couponId))
  const firstOpen = coupons.map((c) => c.opensAt).sort()[0]!
  const issued = new Set<number>()
  let cursor: string | undefined
  do {
    const { data } = await http.get<CursorPage<MyCouponResponse>>(API.coupons.mine, { params: { size: 50, cursor } })
    for (const mine of data.content) {
      if (mine.issuedAt < firstOpen) return issued
      if (left.delete(mine.couponId)) issued.add(mine.couponId)
    }
    cursor = data.nextCursor ?? undefined
  } while (cursor && left.size)
  return issued
}

/**
 * 관리자가 만든 특별 쿠폰 (마감 전). 회차 쿠폰은 categoryId가 있어서 걸러진다.
 * 목록 API는 내가 받았는지 알려 주지 않아서, 로그인했으면 내 쿠폰과 맞춰 본다.
 */
export const fetchSpecialCoupons = async (loggedIn: boolean) => {
  const { data } = await http.get<CursorPage<CouponResponse>>(API.coupons.list, { params: { size: 50 } })
  const special = data.content.filter((c) => c.categoryId === null)
  // 확인하지 못해도 쿠폰은 보여 준다. 이미 받았으면 받기를 눌렀을 때 서버가 알려 준다
  const issued = loggedIn && special.length ? await fetchIssuedIds(special).catch(() => new Set<number>()) : new Set<number>()
  return special.map((c): ClaimableCoupon => {
    const coupon = fromSpecial(c)
    return issued.has(c.couponId) ? { ...coupon, status: 'already' } : coupon
  })
}

/** 남은 수량 폴링용 (서버가 1초 캐시) */
export const fetchCouponStock = async (couponId: number) =>
  (await http.get<CouponStockResponse>(API.coupons.stock(couponId))).data

/** 수량 폴링 결과를 반영한다. 이미 받은 쿠폰의 상태는 건드리지 않는다 */
export const applyStock = (coupon: ClaimableCoupon, stock: CouponStockResponse) => {
  coupon.promo.remaining = stock.remainingQuantity
  if (coupon.status === 'available') coupon.status = CLAIM_STATUS[stock.status]
}

/** 받기 결과. message는 버튼 상태만으로 설명이 안 될 때만 있다 */
export interface ClaimResult {
  status: CouponClaimStatus
  message?: string
}

const CLAIM_FAILURE: Record<string, CouponClaimStatus> = {
  'COUPON409-SOLD_OUT': 'soldOut',
  'COUPON409-ALREADY_ISSUED': 'already',
  'COUPON409-CLOSED': 'closed',
  'COUPON409-NOT_OPEN': 'upcoming',
}

/** 선착순 쿠폰 받기. 201(바로 저장)과 202(접수, 곧 저장) 모두 받은 것으로 본다 */
export const claimCoupon = async (couponId: number): Promise<ClaimResult> => {
  try {
    await http.post(API.coupons.mine, { couponId })
    return { status: 'claimed' }
  } catch (e) {
    const { code, message } = toApiError(e)
    const status = CLAIM_FAILURE[code]
    return status ? { status } : { status: 'available', message }
  }
}

/** 내 쿠폰 목록 (받은 순서 최신순) */
export const fetchMyCoupons = async (status: CouponStatus, cursor?: string): Promise<CursorPage<MyCoupon>> => {
  const [{ data }, categories] = await Promise.all([
    http.get<CursorPage<MyCouponResponse>>(API.coupons.mine, { params: { status, cursor } }),
    // 대상 이름을 못 가져와도 쿠폰은 보여 준다
    fetchCategories().catch(() => []),
  ])
  const targetOf = (id: number | null) =>
    id === null ? '전체 상품' : (categories.find((c) => c.id === id)?.name ?? '대상 상품')
  return {
    ...data,
    content: data.content.map((c) => {
      const { month, day } = kstMonthDay(c.expiresAt)
      return {
        id: c.couponHistoryId,
        categoryId: c.categoryId,
        amount: c.discountAmount,
        title: c.name,
        condition: `${targetOf(c.categoryId)} ${won(c.minOrderAmount)} 이상`,
        expiresLabel: c.status === 'EXPIRED' ? `${month}.${day} 만료` : `${month}월 ${day}일까지`,
        status: c.status,
        tone: c.categoryId === null ? 'info' : 'brand',
      }
    }),
  }
}

/** 쿠폰함 카드 + "쓰러 가기"가 갈 대분류 */
export interface MyCoupon extends Coupon {
  categoryId: number | null
}
