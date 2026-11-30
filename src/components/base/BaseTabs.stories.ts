import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import BaseTabs from './BaseTabs.vue'

/**
 * 밑줄형 탭. v-model로 선택된 key를 주고받는다. (쿠폰함: 사용 가능 / 사용 완료 / 만료)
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
