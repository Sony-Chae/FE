import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import BaseChip from './BaseChip.vue'

/**
 * 필터 칩. 여러 개 중 하나를 고르는 필터(지갑의 전체/충전/결제·환불)에 쓴다.
 * tone="soft"는 탭 아래 세부 항목처럼 한 단계 낮은 필터에 쓴다.
 * tone="outline"은 흰 카드·시트 위에서 여러 개를 켜고 끄는 칩 (알레르기, 더 담을 재료). 선택하면 연한 초록.
 * 콘텐츠 영역을 바꾸는 전환이면 BaseTabs를 쓴다.
 * suggested는 "문장에서 찾음"처럼 서버가 미리 골라 둔 칩 (점선 초록 테두리). 사용자가 확인해야 적용된다.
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
    setup: () => ({ current: ref('all'), items: [['all', '전체'], ['charge', '충전'], ['pay', '결제·환불']] }),
    template: `<div style="display:flex;gap:var(--space-1-5)">
      <BaseChip v-for="[k, l] in items" :key="k" :selected="current === k" @click="current = k">{{ l }}</BaseChip>
    </div>`,
  }),
}

/** 세부 카테고리처럼 한 단계 낮은 필터 */
export const Soft: Story = { args: { tone: 'soft', selected: true } }

/** AI 장보기 알레르기: 문장에서 찾아 미리 골라 둔 칩 */
export const Suggested: Story = {
  render: () => ({
    components: { BaseChip },
    setup: () => ({ on: ref(true) }),
    template: '<BaseChip tone="outline" suggested :selected="on" @click="on = !on">대두 · 문장에서 찾음</BaseChip>',
  }),
}

/** 흰 바탕 위 여러 개 고르기 (알레르기, 더 담을 재료) */
export const Outline: Story = { args: { tone: 'outline', selected: true } }

/** AI 장보기 빠진 재료: 담을 상품이 없어 누를 수 없는 칩 */
export const Readonly: Story = {
  render: () => ({
    components: { BaseChip },
    template: '<BaseChip tone="outline" readonly>대파</BaseChip>',
  }),
}
