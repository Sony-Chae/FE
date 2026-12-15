import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import BaseChip from './BaseChip.vue'

/**
 * 필터 칩. 여러 개 중 하나를 고르는 필터(주문 내역의 전체/결제 완료/취소·실패)에 쓴다.
 * tone="soft"는 탭 아래 세부 항목처럼 한 단계 낮은 필터에 쓴다.
 * 콘텐츠 영역을 바꾸는 전환이면 BaseTabs를 쓴다.
 */
const meta = {
  title: 'Base/BaseChip',
  component: BaseChip,
  args: { selected: false },
  render: (args) => ({ components: { BaseChip }, setup: () => ({ args }), template: '<BaseChip v-bind="args">결제 완료</BaseChip>' }),
} satisfies Meta<typeof BaseChip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Selected: Story = { args: { selected: true } }

/** 필터 그룹: 하나만 선택 */
export const FilterGroup: Story = {
  render: () => ({
    components: { BaseChip },
    setup: () => ({ current: ref('all'), items: [['all', '전체'], ['paid', '결제 완료'], ['failed', '취소·실패']] }),
    template: `<div style="display:flex;gap:6px">
      <BaseChip v-for="[k, l] in items" :key="k" :selected="current === k" @click="current = k">{{ l }}</BaseChip>
    </div>`,
  }),
}

/** 세부 카테고리처럼 한 단계 낮은 필터 */
export const Soft: Story = { args: { tone: 'soft', selected: true } }
