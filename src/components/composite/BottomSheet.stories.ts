import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import BottomSheet from './BottomSheet.vue'
import CouponResultCard from './CouponResultCard.vue'
import BaseButton from '../base/BaseButton.vue'

/**
 * 아래에서 올라오는 시트 (쿠폰 받기 결과, 예약 만료 안내).
 * v-model(open)으로 열고 닫는다. 바깥(어두운 배경) 클릭·Esc, 또는 위쪽 손잡이를 잡고 아래로 끌어내리면 닫힌다. dismissible=false면 막는다.
 * 손잡이는 내용이 길어 스크롤돼도 시트 위쪽에 붙어 있다. 조금만 끌다 놓으면 제자리로 돌아온다.
 * Teleport로 body에 붙어서 부모 overflow에 잘리지 않는다.
 */
const meta = {
  title: 'Composite/BottomSheet',
  component: BottomSheet,
  args: { label: '쿠폰 받기 결과', dismissible: true },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof BottomSheet>

export default meta
type Story = StoryObj<typeof meta>

/** 버튼으로 열고, 바깥 클릭·Esc로 닫기 */
export const CouponResult: Story = {
  render: (args) => ({
    components: { BottomSheet, CouponResultCard, BaseButton },
    setup: () => ({ args, open: ref(true) }),
    template: `<div style="padding:16px"><BaseButton @click="open = true">시트 열기</BaseButton></div>
    <BottomSheet v-bind="args" v-model:open="open">
      <CouponResultCard status="ISSUED" hide-code />
      <BaseButton variant="sale" block>쿠폰 쓰고 바로 구매하기</BaseButton>
    </BottomSheet>`,
  }),
}
