import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BaseButton from './BaseButton.vue'
import BaseIcon from './BaseIcon.vue'

/**
 * 모든 버튼의 기본형. `to`를 주면 RouterLink(<a>)로, `href`를 주면 새 탭으로 여는 외부 링크(<a>)로,
 * 둘 다 없으면 <button>으로 렌더링한다.
 * 앱 안 이동이면 to, 외부 페이지(토스 영수증 등)면 href, 동작(API 호출 등)이면 @click을 쓴다.
 *
 * variant 선택 기준:
 * - primary: 일반 주요 행동 (결제하기, 이 주소로 받을게요)
 * - sale: 타임세일 구매 행동 (지금 구매, 다시 구매하기)
 * - outline: 보조 행동 (쇼핑 계속하기, 알림 받기)
 * - outline-danger: 되돌리기 어려운 행동 (주문 취소)
 * - ghost: 텍스트 링크형 (홈으로, 둘러보기)
 * - info: 일반(비 타임세일) 쿠폰처럼 파란 계열 행동
 * - kakao: 카카오 로그인 전용
 */
const meta = {
  title: 'Base/BaseButton',
  component: BaseButton,
  args: { variant: 'primary', size: 'lg', block: false, disabled: false },
  render: (args) => ({
    components: { BaseButton },
    setup: () => ({ args }),
    template: '<BaseButton v-bind="args">19,900원 결제하기</BaseButton>',
  }),
} satisfies Meta<typeof BaseButton>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}
export const Sale: Story = { args: { variant: 'sale' } }
export const Outline: Story = { args: { variant: 'outline' } }
export const OutlineDanger: Story = {
  args: { variant: 'outline-danger', block: true },
  render: (args) => ({
    components: { BaseButton },
    setup: () => ({ args }),
    template: '<BaseButton v-bind="args">주문 취소하기</BaseButton>',
  }),
}
/** 외부 링크 (새 탭) */
export const ExternalLink: Story = { args: { variant: 'outline', href: 'https://dashboard.tosspayments.com/receipt' } }
export const Disabled: Story = { args: { disabled: true, size: 'sm' } }

export const Kakao: Story = {
  args: { variant: 'kakao', block: true },
  render: (args) => ({
    components: { BaseButton, BaseIcon },
    setup: () => ({ args }),
    template: `<BaseButton v-bind="args">
      <template #icon><BaseIcon name="kakao" :size="20" /></template>
      카카오로 3초 만에 시작하기
    </BaseButton>`,
  }),
}

/** 모든 variant 한눈에 보기 */
export const AllVariants: Story = {
  render: () => ({
    components: { BaseButton },
    template: `<div style="display:flex;flex-direction:column;gap:8px;max-width:358px">
      <BaseButton block>primary</BaseButton>
      <BaseButton block variant="sale">sale</BaseButton>
      <BaseButton block variant="info">info</BaseButton>
      <BaseButton block variant="outline">outline</BaseButton>
      <BaseButton block variant="outline-brand" size="md">outline-brand</BaseButton>
      <BaseButton block variant="outline-danger">outline-danger</BaseButton>
      <BaseButton block variant="ghost" size="md">ghost</BaseButton>
      <BaseButton block disabled>disabled</BaseButton>
    </div>`,
  }),
}

export const Accent: Story = {
  args: { variant: 'accent', size: 'md' },
  render: (args) => ({ components: { BaseButton }, setup: () => ({ args }), template: `<BaseButton v-bind="args">＋ 충전하기</BaseButton>` }),
}

export const Muted: Story = {
  args: { variant: 'muted', size: 'md' },
  render: (args) => ({ components: { BaseButton }, setup: () => ({ args }), template: `<BaseButton v-bind="args">선택 삭제</BaseButton>` }),
}

export const Category: Story = {
  args: { variant: 'category', size: 'md' },
  render: (args) => ({ components: { BaseButton }, setup: () => ({ args }), template: `<BaseButton v-bind="args">채소 › 뿌리채소</BaseButton>` }),
}

export const Link: Story = {
  args: { variant: 'link', size: 'md' },
  render: (args) => ({ components: { BaseButton }, setup: () => ({ args }), template: `<BaseButton v-bind="args">전체보기</BaseButton>` }),
}

export const OnBrand: Story = {
  args: { variant: 'on-brand', size: 'md' },
  render: (args) => ({ components: { BaseButton }, setup: () => ({ args }), template: `<BaseButton v-bind="args">로그인 없이 둘러보기</BaseButton>` }),
}

export const Promo: Story = {
  args: { variant: 'promo', size: 'md' },
  render: (args) => ({
    components: { BaseButton, BaseIcon },
    setup: () => ({ args }),
    template: '<BaseButton v-bind="args"><BaseIcon name="plus" :size="16" />받기</BaseButton>',
  }),
}
