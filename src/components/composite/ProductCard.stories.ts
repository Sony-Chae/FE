import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ProductCard from './ProductCard.vue'
import BaseButton from '../base/BaseButton.vue'

/**
 * 상품 카드.
 * - vertical: 홈 "오늘만 이 가격" 가로 스크롤 카드 (썸네일 위, 텍스트 아래)
 * - horizontal: 타임세일 목록 행 (썸네일 왼쪽, 오른쪽에 action 슬롯 버튼)
 * - grid: 상품 목록·검색 결과의 2열 카드 (썸네일이 칸 너비를 채움)
 * soldOut이면 썸네일과 가격을 흐리게 하고 "품절"을 붙인다.
 * `to`를 주면 카드 전체가 링크가 된다. horizontal + action 버튼을 같이 쓸 땐 to를 주지 않는다
 * (링크 안에 버튼을 넣으면 접근성 위반).
 */
const meta = {
  title: 'Composite/ProductCard',
  component: ProductCard,
  args: {
    layout: 'horizontal',
    name: '한우 등심 1++ 300g',
    tone: 'red',
    price: 24900,
    rate: 50,
    original: 49800,
    meta: '300개 한정 · 쿠폰 200장',
  },
} satisfies Meta<typeof ProductCard>

export default meta
type Story = StoryObj<typeof meta>

/** 타임세일 목록 행 — 오픈 전(비활성 버튼) */
export const HorizontalUpcoming: Story = {
  render: (args) => ({
    components: { ProductCard, BaseButton },
    setup: () => ({ args }),
    template: '<ProductCard v-bind="args"><template #action><BaseButton size="sm" disabled>20:00 오픈</BaseButton></template></ProductCard>',
  }),
}

/** 타임세일 목록 행 — 진행 중 */
export const HorizontalLive: Story = {
  render: (args) => ({
    components: { ProductCard, BaseButton },
    setup: () => ({ args }),
    template: '<ProductCard v-bind="args"><template #action><BaseButton size="sm" variant="sale">구매하기</BaseButton></template></ProductCard>',
  }),
}

/** 홈 "오늘만 이 가격" 카드 — 카드 전체가 링크 */
export const Vertical: Story = {
  args: { layout: 'vertical', name: '유기농 방울토마토 500g', price: 5520, rate: 20, original: undefined, meta: undefined, to: '/time-sales/101' },
}

/** 상품 목록·검색 결과의 2열 카드. 오른쪽은 품절 */
export const Grid: Story = {
  args: { layout: 'grid', name: '유기농 방울토마토 500g', price: 8000, rate: 11, original: 9000, meta: undefined, to: '/products/101' },
  render: (args) => ({
    components: { ProductCard },
    setup: () => ({ args }),
    template: `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 10px">
      <ProductCard v-bind="args" />
      <ProductCard v-bind="args" sold-out />
    </div>`,
  }),
}
