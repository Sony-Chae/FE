import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import BaseTabs from './BaseTabs.vue'

/**
 * 밑줄형 탭. v-model로 선택된 key를 주고받는다. (쿠폰함: 사용 가능 / 사용 완료 / 만료)
 * 탭이 많아 한 화면에 안 들어가면 scrollable로 옆으로 밀어 넘긴다. (상품 목록의 대분류)
 */
const meta = {
  title: 'Base/BaseTabs',
  component: BaseTabs,
  args: {
    label: '쿠폰 상태',
    modelValue: 'AVAILABLE',
    tabs: [
      { key: 'AVAILABLE', label: '사용 가능', count: 2 },
      { key: 'USED', label: '사용 완료', count: 1 },
      { key: 'EXPIRED', label: '만료', count: 1 },
    ],
  },
  render: (args) => ({
    components: { BaseTabs },
    setup: () => ({ args, value: ref(args.modelValue) }),
    template: '<div style="background:var(--color-bg-surface)"><BaseTabs v-bind="args" v-model="value" /></div>',
  }),
} satisfies Meta<typeof BaseTabs>

export default meta
type Story = StoryObj<typeof meta>

export const CouponTabs: Story = {}

/** 탭이 많을 때: 옆으로 밀어 넘긴다 */
export const Scrollable: Story = {
  args: {
    label: '카테고리',
    scrollable: true,
    tabs: ['전체', '과자·간식', '음료·커피·차', '정육·가공육', '면·간편식', '소스·양념·오일', '수산·해산물'].map((label, i) => ({ key: String(i), label })),
    modelValue: '0',
  },
}

export const Compact: Story = {
  args: { compact: true, label: '주문 상태', modelValue: 'all', tabs: [{ key: 'all', label: '주문내역' }, { key: 'canceled', label: '주문 취소' }] },
}

export const Segmented: Story = { args: { segmented: true, label: '거래 내역 종류', modelValue: 'all', tabs: [{ key: 'all', label: '전체' }, { key: 'charge', label: '충전' }, { key: 'pay', label: '결제·환불' }] } }
