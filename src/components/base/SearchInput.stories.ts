import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import SearchInput from './SearchInput.vue'

/**
 * 검색 입력창. 라벨은 화면에 안 보이지만 스크린리더에는 읽힌다.
 * to를 주면 입력창 모양의 링크가 된다 (홈·검색 결과에서 검색 화면으로 이동).
 */
const meta = {
  title: 'Base/SearchInput',
  component: SearchInput,
  args: { label: '상품 검색', placeholder: '오늘 저녁 뭐 먹지? 검색해 보세요' },
  render: (args) => ({
    components: { SearchInput },
    setup: () => ({ args, q: ref('') }),
    template: '<SearchInput v-bind="args" v-model="q" /><p style="font-size:12px">입력값: {{ q }}</p>',
  }),
} satisfies Meta<typeof SearchInput>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** 홈·검색 결과: 누르면 검색 화면으로 이동 */
export const Link: Story = {
  render: () => ({ components: { SearchInput }, template: '<SearchInput to="/search" />' }),
}
