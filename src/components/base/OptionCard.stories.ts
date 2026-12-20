import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import OptionCard from './OptionCard.vue'

/**
 * 라디오 카드. 같은 name 을 가진 여러 개를 fieldset 안에 두고 v-model 로 고른 값을 묶는다.
 * 카드 전체가 <label> 이라 어디를 눌러도 선택된다. 고르면 초록 테두리 + 연한 초록 바탕.
 * 제목·설명만 있는 선택지("내 정보에도 저장 / 이번 장보기에만")는 title·description 으로,
 * 상품처럼 그림이 있는 선택지는 media·default 슬롯으로 채운다.
 */
const meta = {
  title: 'Base/OptionCard',
  component: OptionCard,
  args: { value: 'draft', name: 'save', title: '이번 장보기에만', description: '내 정보는 그대로 둬요.' },
} satisfies Meta<typeof OptionCard>

export default meta
type Story = StoryObj<typeof meta>

/** 두 선택지 중 하나 (알레르기 저장 위치) */
export const Group: Story = {
  render: () => ({
    components: { OptionCard },
    setup: () => ({ picked: ref('draft') }),
    template: `<fieldset style="display:flex;flex-direction:column;gap:10px;border:0;padding:0">
      <OptionCard v-model="picked" name="save" value="me" title="내 정보에도 저장" description="다음 AI 장보기도 이 알레르기로 시작해요." />
      <OptionCard v-model="picked" name="save" value="draft" title="이번 장보기에만" description="내 정보는 그대로 둬요." />
    </fieldset>`,
  }),
}

/** 고르지 않은 카드 하나 */
export const Unselected: Story = {}
