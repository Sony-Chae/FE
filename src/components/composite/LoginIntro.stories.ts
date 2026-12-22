import type { Meta, StoryObj } from '@storybook/vue3-vite'
import PageLayout from '@/components/layout/PageLayout.vue'
import LoginIntro from './LoginIntro.vue'

/**
 * 로그인 화면의 3D 로고와 눈을 깜빡이는 채소니. 거꾸로 매달린 캐릭터의 새싹이 로고의 ㅅ에 이어진다. 로컬 이미지로 표시하며 API를 호출하지 않는다.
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
    template: '<PageLayout background="cream" :padded="false"><LoginIntro /></PageLayout>',
  }),
}
