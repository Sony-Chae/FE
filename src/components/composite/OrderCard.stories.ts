import type { Meta, StoryObj } from '@storybook/vue3-vite'
import OrderCard from './OrderCard.vue'
import { orders } from '@/mocks/data'

/**
 * 주문 내역 목록의 한 행 (흰 페이지 위, 행 사이 구분선). 주문 상태(OrderStatus) + 배송 단계(DeliveryStatus)로 뱃지 색·문구가 자동으로 정해진다.
 * 상태 → 뱃지 매핑을 이 컴포넌트 한 곳에서만 관리해서, 화면마다 색이 달라지는 걸 막는다.
 * EXPIRED 주문은 목록에서 기본 제외지만(API), 들어오면 회색 "주문서 만료"로 보인다.
 */
const meta = {
  title: 'Composite/OrderCard',
  component: OrderCard,
  args: { order: orders[0]!, to: '/orders/48213' },
} satisfies Meta<typeof OrderCard>

export default meta
type Story = StoryObj<typeof meta>

export const Paid: Story = {}
export const Delivered: Story = { args: { order: orders[1]! } }
export const Canceled: Story = { args: { order: orders[2]! } }
export const Expired: Story = { args: { order: { ...orders[0]!, status: 'EXPIRED', note: undefined } } }
