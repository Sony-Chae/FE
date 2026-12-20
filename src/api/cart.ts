/** 장바구니 API (모두 로그인 필요). 화면은 이 함수들을 직접 부르지 않고 stores/cart.ts를 쓴다 */
import { API } from './endpoints'
import { http } from './http'
import type { CartItem, CartItemResponse, CartResponse } from '@/types/domain'

const toCartItem = (i: CartItemResponse): CartItem => ({
  cartItemId: i.cartItemId,
  product: {
    id: i.productId,
    name: i.productName,
    // 장바구니 응답에는 카테고리가 없어 색을 고를 수 없다
    tone: 'neutral',
    imageUrl: i.imageUrl ?? undefined,
    originalPrice: i.price,
    salePrice: i.unitPrice,
    discountRate: i.discountRate ?? undefined,
  },
  quantity: i.quantity,
  lineAmount: i.lineAmount,
  stockQuantity: i.stockQuantity,
  stockStatus: i.stockStatus,
  aiCartMenus: i.aiCartMenus ?? [],
})

const items = (data: CartResponse) => data.items.map(toCartItem)

/** 최근에 담은 것이 먼저 */
export const fetchCart = async () => items((await http.get<CartResponse>(API.cart.get)).data)

/** 담기. 이미 담은 상품이면 기존 수량에 더해진다. 재고보다 많으면 409 STOCK409-OUT_OF_STOCK */
export const addCartItem = async (productId: number, quantity: number) =>
  items((await http.post<CartResponse>(API.cart.items, { productId, quantity })).data)

/** 수량 변경. 증감이 아니라 최종 수량을 보낸다 */
export const updateCartItem = async (cartItemId: number, quantity: number) =>
  items((await http.patch<CartResponse>(API.cart.item(cartItemId), { quantity })).data)

export const deleteCartItem = (cartItemId: number) => http.delete(API.cart.item(cartItemId))
