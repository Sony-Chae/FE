import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import BaseSwitch from './BaseSwitch.vue'

/**
 * 켜기·끄기 스위치 한 줄. 왼쪽에 이름과 설명, 오른쪽에 스위치가 있고 줄 전체를 누를 수 있다. (마이 · 재입고 알림)
 * 누르는 즉시 적용되는 설정에 쓴다. 저장 버튼을 눌러야 적용되는 값에는 쓰지 않는다.
 */
const meta = {
  title: 'Base/BaseSwitch',
  component: BaseSwitch,
  args: { modelValue: true, label: '재입고 알림', description: '신청한 상품이 다시 들어오면 알려 드려요' },
  render: (args) => ({
    components: { BaseSwitch },
    setup: () => ({ args, on: ref(args.modelValue) }),
    template: '<BaseSwitch v-bind="args" v-model="on" />',
  }),
} satisfies Meta<typeof BaseSwitch>

export default meta
type Story = StoryObj<typeof meta>

export const On: Story = {}
export const Off: Story = { args: { modelValue: false } }
/** 저장하는 중 */
export const Disabled: Story = { args: { disabled: true } }
/** 요약 줄과 나란히 놓는 작은 스위치 (AI 장바구니 · 다이어트) */
export const Small: Story = { args: { size: 'sm', label: '다이어트', description: undefined } }
