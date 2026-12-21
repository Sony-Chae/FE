import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SettingRow from './SettingRow.vue'
import BaseButton from './BaseButton.vue'

/**
 * 설정 한 줄: 왼쪽에 굵은 이름과 설명, 오른쪽에 버튼. 마이의 "알레르기 · 등록하기/수정하기" 처럼
 * 값을 보여 주고 바꾸는 화면으로 보내는 줄에 쓴다. 켜고 끄는 줄은 BaseSwitch 를 쓴다 (글자 모양이 같다).
 */
const meta = {
  title: 'Base/SettingRow',
  component: SettingRow,
  args: { label: '알레르기', description: '등록한 알레르기가 없어요' },
  render: (args) => ({
    components: { SettingRow, BaseButton },
    setup: () => ({ args }),
    template: `<SettingRow v-bind="args"><template #action><BaseButton variant="ghost" size="sm">{{ args.description === '등록한 알레르기가 없어요' ? '등록하기' : '수정하기' }}</BaseButton></template></SettingRow>`,
  }),
} satisfies Meta<typeof SettingRow>

export default meta
type Story = StoryObj<typeof meta>

/** 아직 등록 안 함 → 등록하기 */
export const Empty: Story = {}

/** 등록됨 → 수정하기 */
export const Registered: Story = { args: { description: '땅콩 · 우유 · 새우' } }
