import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ShoppingAgent from './ShoppingAgent.vue'

/**
 * 홈에서 AI 장보기로 이동하거나 대화 시작 안내를 보여 준다. API 호출은 부모가 맡는다.
 * 머리말: 홈(compact)은 "[사용자명]님의 건강을 지키는 채소니 AI" (이름이 없으면 "건강을 지키는 채소니 AI"), 채팅방은 "채소니 AI".
 * 이름은 홈이 auth.user.nickname 으로 넘긴다.
 */
const meta = {
  title: 'Composite/ShoppingAgent',
  component: ShoppingAgent,
  args: {},
} satisfies Meta<typeof ShoppingAgent>

export default meta
type Story = StoryObj<typeof meta>

/** AI 장보기 채팅방 첫 화면. 그라데이션은 페이지(PageLayout background="agent")가 깐다 */
export const Welcome: Story = {
  decorators: [() => ({ template: '<div style="padding: 16px; background: var(--gradient-agent)"><story /></div>' })],
}
/** 홈 — 머리말에 이름 */
export const Compact: Story = { args: { compact: true, userName: '채소' } }
/** 로그인 전 (이름 없음) */
export const NoName: Story = { args: { compact: true, userName: null } }
