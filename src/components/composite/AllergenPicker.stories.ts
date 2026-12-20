import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import AllergenPicker from './AllergenPicker.vue'
import { allergensMock } from '@/mocks/data'

/**
 * 알레르기 고르기 칩 묶음 (AI 장보기 "알레르기 바꾸기" 시트). v-model 은 고른 알레르기 id 전부.
 * 데이터: GET /api/allergens (23종). 문장에서 찾은 알레르기(초안 만들기 응답의 suggestedAllergenIds)는
 * 점선 테두리 + "문장에서 찾음"으로 보여 준다 — 적용은 사용자가 [적용하기]를 눌러야 된다 (SET_ALLERGIES).
 */
const meta = {
  title: 'Composite/AllergenPicker',
  component: AllergenPicker,
  args: { allergens: allergensMock, suggestedIds: [] },
} satisfies Meta<typeof AllergenPicker>

export default meta
type Story = StoryObj<typeof meta>

/** 내 알레르기(우유)로 시작 */
export const Saved: Story = {
  render: (args) => ({
    components: { AllergenPicker },
    setup: () => ({ args, picked: ref([2]) }),
    template: '<AllergenPicker v-bind="args" v-model="picked" />',
  }),
}

/** 문장에서 대두를 찾아 미리 골라 둠 */
export const Suggested: Story = {
  args: { suggestedIds: [5] },
  render: (args) => ({
    components: { AllergenPicker },
    setup: () => ({ args, picked: ref([2, 5]) }),
    template: '<AllergenPicker v-bind="args" v-model="picked" />',
  }),
}
