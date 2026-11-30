import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import AddressOption from './AddressOption.vue'
import { addresses } from '@/mocks/data'

/**
 * 배송지 선택 라디오 카드. 같은 name을 가진 여러 개를 fieldset 안에 두고 v-model로 선택 id를 묶는다.
 * 카드 전체가 <label>이라 어디를 눌러도 선택된다.
 */
const meta = {
  title: 'Composite/AddressOption',
  component: AddressOption,
  args: { address: addresses[0]!, name: 'address' },
} satisfies Meta<typeof AddressOption>

export default meta
type Story = StoryObj<typeof meta>

/** 라디오 그룹으로 묶어 쓰는 예 */
export const Group: Story = {
  render: () => ({
    components: { AddressOption },
    setup: () => ({ addresses, selected: ref(3) }),
    template: `<fieldset style="border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:10px">
      <AddressOption v-for="a in addresses" :key="a.id" v-model="selected" :address="a" name="address" />
    </fieldset>`,
  }),
}
