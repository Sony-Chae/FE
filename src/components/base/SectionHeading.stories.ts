import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SectionHeading from './SectionHeading.vue'
import BaseButton from './BaseButton.vue'

/**
 * 쇼핑 화면(홈 피드 등)의 섹션 머리. 작은 초록 라벨 위에 큰 제목을 두고, 오른쪽에 "전체보기" 같은 링크를 둔다.
 */
const meta = {
  title: 'Base/SectionHeading',
  component: SectionHeading,
  args: { title: '많이 팔린 TOP 10', eyebrow: '최근 3일 BEST' },
} satisfies Meta<typeof SectionHeading>

export default meta
type Story = StoryObj<typeof meta>

export const WithEyebrow: Story = {}

export const WithAction: Story = {
  args: { title: '지금 할인 중', eyebrow: 'SALE' },
  render: (args) => ({
    components: { SectionHeading, BaseButton },
    setup: () => ({ args }),
    template: `<SectionHeading v-bind="args"><template #action><BaseButton variant="link" to="/products">전체보기</BaseButton></template></SectionHeading>`,
  }),
}

export const TitleOnly: Story = { args: { eyebrow: undefined, title: '최근 본 상품' } }
