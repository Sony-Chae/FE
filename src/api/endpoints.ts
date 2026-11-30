/**
 * API 경로를 모아 두는 곳. 경로가 바뀌면 화면을 고치지 않고 이 파일만 고친다.
 *
 * 아직 실제 경로가 정해지지 않았다. 명세가 확정되면 아래 "쓰는 방법"과 같은 형태로 채운다.
 * 화면에서는 경로 문자열을 직접 쓰지 않고 항상 이 객체를 통해 쓴다.
 *
 * API 하나 붙이는 순서
 * 1. 이 파일에 경로를 추가한다 (아래 "쓰는 방법" 형태).
 * 2. src/types/domain.ts에 응답 타입을 추가한다.
 * 3. http 클라이언트가 아직 없다. 첫 연동 때 axios 인스턴스를 한 번 만든다
 *    (baseURL = import.meta.env.VITE_API_BASE, 인증 헤더·공통 에러 처리를 여기 모은다).
 * 4. 그 화면의 `// TODO: … (API 확정 후)` 자리를 실제 호출로 바꾼다.
 * 5. 그 화면이 쓰던 src/mocks/data.ts 목업을 지운다.
 * 6. docs/screen-map.md의 "API (미정)" 열을 채운다.
 */

/*
 * 쓰는 방법 (예시 — 실제 경로가 정해지면 이 형태로 아래 API에 채운다)
 *
 * export const API = {
 *   // 1) 고정 경로는 문자열
 *   home: '/api/home',
 *
 *   // 2) 같은 도메인은 묶어 둔다
 *   cart: {
 *     get: '/api/cart',
 *     items: '/api/cart/items',
 *
 *     // 3) 경로에 값이 들어가면 함수로
 *     item: (cartItemId: number) => `/api/cart/items/${cartItemId}`,
 *   },
 *
 *   // 4) 쿼리는 경로에 넣지 않는다. 호출할 때 params로 넘긴다
 *   rankings: { bestSellers: '/api/rankings/best-sellers' },
 * } as const
 *
 * 화면에서:
 *
 *   import { API } from '@/api/endpoints'
 *
 *   const { data } = await api.get(API.cart.get)
 *   await api.patch(API.cart.item(cartItemId), { quantity: 3 })
 *   await api.get(API.rankings.bestSellers, { params: { days: 3, size: 5 } })
 */

/** 확정된 경로를 위 예시 형태로 채운다. */
export const API = {} as const
