/** 검색 API — 자동완성 · 최근 검색어 · 인기 검색어. 검색 결과 자체는 products.ts의 fetchProducts */
import { API } from './endpoints'
import { http } from './http'
import type { SearchSuggestion } from '@/types/domain'

/** 서버가 받는 검색어 최대 길이. 넘기면 400 */
export const KEYWORD_MAX = 50

/** 입력 중 자동완성 (최대 5개). 새로 입력하면 signal로 이전 요청을 취소한다 */
export const fetchSuggestions = async (keyword: string, signal?: AbortSignal) =>
  (await http.get<SearchSuggestion[]>(API.products.suggestions, { params: { keyword }, signal })).data

/** 인기 검색어 (최근 24시간, 순위순 최대 10개). 검색이 없었으면 빈 배열 */
export const fetchPopularKeywords = async () =>
  (await http.get<{ keywords: { rank: number; keyword: string }[] }>(API.popularSearches)).data.keywords.map((k) => k.keyword)

/**
 * 내 최근 검색어 (최신순 최대 6개). 로그인 필요.
 * 저장은 서버가 한다: 로그인 상태로 검색했고 결과가 1건 이상일 때.
 */
export const fetchRecentKeywords = async () =>
  (await http.get<{ keyword: string }[]>(API.recentSearches)).data.map((k) => k.keyword)

export const deleteRecentKeyword = (keyword: string) => http.delete(API.recentSearches, { params: { keyword } })

export const deleteAllRecentKeywords = () => http.delete(API.recentSearches)
