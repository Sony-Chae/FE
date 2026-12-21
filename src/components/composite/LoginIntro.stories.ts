import type { Meta, StoryObj } from '@storybook/vue3-vite'
import PageLayout from '@/components/layout/PageLayout.vue'
import LoginIntro from './LoginIntro.vue'

/**
 * 로그인 화면의 로고와 브랜드 일러스트. 로컬 이미지로 표시하며 API를 호출하지 않는다.
 */
const meta = {
  title: 'Composite/LoginIntro',
  component: LoginIntro,
  args: {},
} satisfies Meta<typeof LoginIntro>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => ({
    components: { PageLayout, LoginIntro },
    template: '<PageLayout background="brand" :padded="false"><LoginIntro /></PageLayout>',
  }),
}
