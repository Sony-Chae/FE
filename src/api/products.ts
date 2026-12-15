/** 상품·카테고리 API + 응답 → 화면 타입 변환 */
import { API } from './endpoints'
import { http } from './http'
import type {
  BestSellersResponse,
  Category,
  CategoryResponse,
  CursorPage,
  ProductDetailResponse,
  ProductFilter,
  ProductSort,
  ProductSummary,
  ProductSummaryResponse,
  RankingItem,
  Tone,
} from '@/types/domain'
import { CATEGORY_ICON } from '@/utils/categoryIcons'

/** 대분류 id → 썸네일 배경 톤. 서버에는 색이 없어서 화면에서 정한다 */
const CATEGORY_TONE: Record<number, Tone> = {
  1: 'yellow',
  2: 'blue',
  3: 'red',
  4: 'orange',
  5: 'purple',
  6: 'blue',
  7: 'neutral',
  8: 'green',
  9: 'yellow',
  10: 'purple',
  11: 'neutral',
}

/** 소분류 id는 "대분류 id × 100 + 순번"이라 100으로 나누면 대분류다 */
export const toneOfCategory = (categoryId: number): Tone =>
  CATEGORY_TONE[categoryId >= 100 ? Math.floor(categoryId / 100) : categoryId] ?? 'neutral'

type Priced = Pick<ProductSummaryResponse, 'id' | 'name' | 'price' | 'discountRate' | 'discountedPrice' | 'imageUrl' | 'soldOut'>

export const toProductSummary = (p: Priced, categoryId: number): ProductSummary => ({
  id: p.id,
  name: p.name,
  tone: toneOfCategory(categoryId),
  imageUrl: p.imageUrl ?? undefined,
  originalPrice: p.price,
  salePrice: p.discountedPrice ?? p.price,
  discountRate: p.discountRate ?? undefined,
  soldOut: p.soldOut,
})

export const toCategory = (c: CategoryResponse): Category => ({
  key: String(c.id),
  name: c.name,
  short: c.name.split('·')[0]!.slice(0, 3),
  tone: toneOfCategory(c.id),
  icon: CATEGORY_ICON[c.id],
})

let categories: Promise<CategoryResponse[]> | null = null

/** 카테고리 트리. 거의 바뀌지 않아 앱을 켠 동안 한 번만 부른다 (실패하면 다음에 다시) */
export const fetchCategories = () => {
  categories ??= http.get<CategoryResponse[]>(API.categories).then(
    (r) => r.data,
    (e) => {
      categories = null
      throw e
    },
  )
  return categories
}

export const fetchProducts = async (
  params: ProductFilter & { sort?: ProductSort; cursor?: string; size?: number },
): Promise<CursorPage<ProductSummary>> => {
  const { data } = await http.get<CursorPage<ProductSummaryResponse>>(API.products.list, { params })
  return { ...data, content: data.content.map((p) => toProductSummary(p, p.categoryId)) }
}

export const fetchProductCount = async (params: ProductFilter) =>
  (await http.get<{ totalCount: number }>(API.products.count, { params })).data.totalCount

export const fetchProduct = async (productId: number) =>
  (await http.get<ProductDetailResponse>(API.products.detail(productId))).data

/** 최근 3일 많이 팔린 상품 (1위부터 최대 10개). 판매 내역이 없으면 빈 배열 */
export const fetchBestSellers = async (): Promise<RankingItem[]> =>
  (await http.get<BestSellersResponse>(API.products.bestSellers)).data.products.map((b) => ({
    ...b,
    product: toProductSummary(b.product, b.product.categoryId),
  }))
