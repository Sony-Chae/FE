import type { Meta, StoryObj } from '@storybook/vue3-vite'
import AppHeader from './AppHeader.vue'
import SearchInput from '../base/SearchInput.vue'
import BaseTabs from '../base/BaseTabs.vue'

/**
 * 상단 헤더.
 * - back: 뒤로가기 + 제목 (주문서, 주문 상세, 배송지 등 하위 화면). showCart면 오른쪽에 장바구니 버튼 (상품 상세)
 * - back·title + showNotice: 오른쪽에 알림 종. 결제처럼 집중해야 하는 화면에는 켜지 않는다.
 * - title: 큰 제목만 (쿠폰함, 주문 내역 등 탭 루트 화면). 아래 slot에 탭/필터를 넣는다.
 * - home: 로고 + (선택) 동네 + 알림 종 + 장바구니 (홈 전용). 아래 slot에 검색창을 넣는다.
 * - back + search slot: 제목 자리에 검색창 (검색, 검색 결과)
 *   장바구니 버튼은 cart-click을 보낸다 → 화면에서 /cart로 이동.
 */
const meta = {
  title: 'Layout/AppHeader',
  component: AppHeader,
  parameters: { layout: 'fullscreen' },
  args: { variant: 'back', title: '주문서' },
} satisfies Meta<typeof AppHeader>

export default meta
type Story = StoryObj<typeof meta>

/** 하위 화면: 뒤로가기 + 제목 */
export const Back: Story = {}

/** 상품 상세: 뒤로가기 + 장바구니 */
export const BackWithCart: Story = { args: { title: '', showCart: true, cartCount: 3 } }

/** 상품 상세: 뒤로가기 + 알림 종 + 장바구니 */
export const BackWithNotice: Story = { args: { title: '', showNotice: true, noticeCount: 2, showCart: true, cartCount: 3 } }

/** 탭 루트 화면: 큰 제목 + 알림 종 */
export const TitleWithNotice: Story = { args: { variant: 'title', title: '마이', showNotice: true, noticeCount: 2 } }

/** 탭 루트 화면: 큰 제목 + 아래 탭 */
export const TitleWithTabs: Story = {
  args: { variant: 'title', title: '쿠폰함' },
  render: (args) => ({
    components: { AppHeader, BaseTabs },
    setup: () => ({ args, tab: 'a', tabs: [{ key: 'a', label: '사용 가능', count: 2 }, { key: 'b', label: '사용 완료', count: 1 }, { key: 'c', label: '만료', count: 1 }] }),
    template: '<AppHeader v-bind="args"><BaseTabs v-model="tab" :tabs="tabs" label="쿠폰 상태" /></AppHeader>',
  }),
}

/** 홈 전용: 로고 + 알림 종 + 장바구니 + 검색 (region을 주면 동네 버튼도 표시) */
export const Home: Story = {
  args: { variant: 'home', cartCount: 3, noticeCount: 2 },
  render: (args) => ({
    components: { AppHeader, SearchInput },
    setup: () => ({ args }),
    template: '<AppHeader v-bind="args"><SearchInput /></AppHeader>',
  }),
}

/** 검색 화면: 뒤로가기 + 검색창 */
export const Search: Story = {
  render: () => ({
    components: { AppHeader, SearchInput },
    template: '<AppHeader><template #search><SearchInput model-value="두부" /></template></AppHeader>',
  }),
}
