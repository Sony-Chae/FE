import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { useTemplateRef } from 'vue'
import BaseButton from './BaseButton.vue'
import BaseToast from './BaseToast.vue'

/**
 * 잠깐 떴다 사라지는 알림. 화면을 가리지 않고 방금 한 일의 결과를 알려 준다. (장바구니에 담았어요 · 보러 가기)
 * PageLayout의 footer 슬롯 안에 두면 하단 버튼 바로 위에 뜬다. 부모가 ref로 show()를 부른다.
 * 어느 화면에서든 떠야 하는 알림은 placement="top"으로 App.vue에 둔다. (쿠폰이 열렸어요 · 받으러 가기)
 * 사용자가 답해야 하는 일이면 BottomSheet, 계속 보여야 하는 안내면 NoticeBanner를 쓴다.
 */
const meta = {
  title: 'Base/BaseToast',
  component: BaseToast,
  render: () => ({
    components: { BaseToast, BaseButton },
    setup: () => {
      const toast = useTemplateRef<InstanceType<typeof BaseToast>>('toast')
      return { ok: () => toast.value?.show('장바구니에 담았어요', '/cart'), fail: () => toast.value?.show('재고가 부족합니다.') }
    },
    template: `<div style="position:relative;margin-top:80px">
      <BaseToast ref="toast" />
      <BaseButton block @click="ok">담기 성공</BaseButton>
      <BaseButton variant="outline" block @click="fail">재고 부족</BaseButton>
    </div>`,
  }),
} satisfies Meta<typeof BaseToast>

export default meta
type Story = StoryObj<typeof meta>

/** 버튼을 눌러 성공(링크 있음)과 실패(문구만)를 띄워 본다 */
export const Default: Story = {}

/** 화면 위쪽에 고정 (앱 전체 알림) */
export const Top: Story = {
  render: () => ({
    components: { BaseToast, BaseButton },
    setup: () => {
      const toast = useTemplateRef<InstanceType<typeof BaseToast>>('toast')
      return { open: () => toast.value?.show('20시 쿠폰이 열렸어요', '/coupons/today') }
    },
    template: `<div style="min-height:200px;padding-top:140px">
      <BaseToast ref="toast" placement="top" action-label="받으러 가기" />
      <BaseButton block @click="open">쿠폰 오픈</BaseButton>
    </div>`,
  }),
}
