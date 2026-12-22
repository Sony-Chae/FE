import type { Meta, StoryObj } from '@storybook/vue3-vite'
import PageLayout from './PageLayout.vue'
import AppHeader from './AppHeader.vue'
import BottomTabBar from './BottomTabBar.vue'
import BottomCTA from './BottomCTA.vue'
import BaseButton from '../base/BaseButton.vue'
import SectionCard from '../composite/SectionCard.vue'

/**
 * 모든 페이지의 최상위 틀. 모바일 앱 화면 폭(최대 480px)을 가운데 정렬하고,
 * header / 본문 / footer(하단 고정 영역) 슬롯을 제공한다.
 *
 * - footer 슬롯에는 BottomTabBar 또는 BottomCTA 중 하나를 넣는다.
 * - footer는 position: sticky라서 본문이 짧으면 화면 맨 아래, 길면 스크롤해도 하단에 붙는다.
 *   (fixed와 달리 본문에 padding-bottom을 계산해 줄 필요가 없음)
 * - 높이는 100dvh: 모바일 브라우저 주소창이 접히고 펴져도 정확한 높이를 쓴다.
 */
const meta = {
  title: 'Layout/PageLayout',
  component: PageLayout,
  parameters: { layout: 'fullscreen' },
  args: { background: 'app', padded: true },
} satisfies Meta<typeof PageLayout>

export default meta
type Story = StoryObj<typeof meta>

/** 탭 루트 화면 골격: 제목 헤더 + 카드 + 하단 탭바 */
export const TabRoot: Story = {
  render: (args) => ({
    components: { PageLayout, AppHeader, BottomTabBar, SectionCard },
    setup: () => ({ args }),
    template: `<PageLayout v-bind="args">
      <template #header><AppHeader variant="title" title="마이" /></template>
      <SectionCard v-for="i in 3" :key="i">카드 {{ i }}</SectionCard>
      <template #footer><BottomTabBar active="my" /></template>
    </PageLayout>`,
  }),
}

/** 하위 화면 골격: 뒤로 헤더 + 카드 + 하단 CTA */
export const SubPage: Story = {
  render: (args) => ({
    components: { PageLayout, AppHeader, BottomCTA, BaseButton, SectionCard },
    setup: () => ({ args }),
    template: `<PageLayout v-bind="args">
      <template #header><AppHeader title="주문서" /></template>
      <SectionCard title="결제 수단">내용</SectionCard>
      <template #footer><BottomCTA><BaseButton block>결제하기</BaseButton></BottomCTA></template>
    </PageLayout>`,
  }),
}

/** 로그인에 사용하는 밀크 크림 배경. */
export const Cream: Story = { args: { background: 'cream' } }
