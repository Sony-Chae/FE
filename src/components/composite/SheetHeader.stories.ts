import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SheetHeader from './SheetHeader.vue'

/**
 * 시트 제목과 선택적 설명을 정렬한다. 부모가 조회한 내용을 슬롯으로 전달한다.
 */
const meta = {
  title: 'Composite/SheetHeader',
  component: SheetHeader,
  args: {},
  render: (args) => ({ components: { SheetHeader }, setup: () => ({ args }), template: `<SheetHeader v-bind="args">쿠폰 선택<template #description>주문 금액 15,000원 기준</template></SheetHeader>` }),
} satisfies Meta<typeof SheetHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Stacked: Story = {}
export const Inline: Story = { args: { inline: true } }
