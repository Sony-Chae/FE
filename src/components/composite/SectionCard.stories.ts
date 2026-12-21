import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import SectionCard from './SectionCard.vue'
import SummaryRow from './SummaryRow.vue'
import BaseButton from '@/components/base/BaseButton.vue'

/**
 * 흰 둥근 카드 섹션. 주문서·주문 상세·결제 완료·홈 피드의 블록 단위. 흰 페이지(PageLayout surface) 위에서는 구분선·그림자가 붙는다.
 * title을 주면 15px 굵은 제목이 붙고, action 슬롯에는 "변경" 같은 링크를 둔다.
 * heading=feed 면 쇼핑 화면 섹션 머리(SectionHeading: 초록 라벨 eyebrow + 큰 제목)를 쓴다.
 * tone=brand-soft는 쿠폰 적용됨, inverse는 동네 순위 같은 강조 블록, danger는 "준비하지 못했어요" 같은 실패 안내(흰 바탕 + 빨간 테두리).
 */
const meta = {
  title: 'Composite/SectionCard',
  component: SectionCard,
  args: { tone: 'surface', direction: 'column' },
} satisfies Meta<typeof SectionCard>

export default meta
type Story = StoryObj<typeof meta>

/** 제목 + 금액표 */
export const WithTitle: Story = {
  args: { title: '결제 정보' },
  render: (args) => ({
    components: { SectionCard, SummaryRow },
    setup: () => ({ args }),
    template: `<SectionCard v-bind="args">
      <SummaryRow label="상품 금액" value="24,900원" />
      <SummaryRow label="쿠폰 할인" value="−5,000원" emphasis="discount" />
      <SummaryRow label="결제 금액" value="19,900원" emphasis="total" />
    </SectionCard>`,
  }),
}

/** 위 구분선 (흰 페이지의 주문서처럼 섹션끼리 붙어 보일 때) */
export const Divided: Story = {
  args: { divided: true, title: '결제 정보' },
  parameters: { backgrounds: { value: 'surface' } },
  render: (args) => ({
    components: { SectionCard, SummaryRow },
    setup: () => ({ args }),
    template: `<SectionCard v-bind="args">
      <SummaryRow label="상품 금액" value="24,900원" />
      <SummaryRow label="결제 금액" value="24,900원" emphasis="total" />
    </SectionCard>`,
  }),
}

/** 홈 피드 섹션 (초록 라벨 + 큰 제목 + 전체보기) */
export const Feed: Story = {
  args: { heading: 'feed', eyebrow: 'SALE', title: '지금 할인 중' },
  render: (args) => ({
    components: { SectionCard, BaseButton },
    setup: () => ({ args }),
    template: `<SectionCard v-bind="args">
      <span>할인 상품 목록</span>
      <template #action><BaseButton variant="link" to="/products">전체보기</BaseButton></template>
    </SectionCard>`,
  }),
}

/** 내용 | 변경 링크 가로 배치 */
export const RowWithAction: Story = {
  args: { direction: 'row', tone: 'brand-soft' },
  render: (args) => ({
    components: { SectionCard },
    setup: () => ({ args }),
    template: `<SectionCard v-bind="args">
      <span style="font-size:12px;font-weight:700">쿠폰</span>
      <strong>타임세일 5,000원 적용됨</strong>
      <template #action><a href="#">변경</a></template>
    </SectionCard>`,
  }),
}

/** 실패 안내 (AI 장보기 준비 실패) */
export const Danger: Story = {
  args: { tone: 'danger', title: '장바구니를 준비하지 못했어요' },
  render: (args) => ({
    components: { SectionCard, BaseButton },
    setup: () => ({ args }),
    template: `<SectionCard v-bind="args">
      <span>다시 요청해 주세요.</span>
      <div><BaseButton size="sm">다시 요청하기</BaseButton></div>
    </SectionCard>`,
  }),
}

/** 제목을 눌러 접고 펴기 (장바구니의 채소니가 담은 장바구니) */
export const Collapsible: Story = {
  args: { tone: 'brand-soft', title: '채소니가 담은 장바구니', collapsible: true },
  render: (args) => ({
    components: { SectionCard },
    setup: () => ({ args, open: ref(false) }),
    template: `<SectionCard v-bind="args" v-model:open="open"><span>부대찌개 재료 3개</span></SectionCard>`,
  }),
}
