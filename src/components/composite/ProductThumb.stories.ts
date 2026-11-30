import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ProductThumb from './ProductThumb.vue'

/**
 * 상품 썸네일. 이미지가 없으면 톤 배경 + 상품명 첫 글자를 보여 준다.
 * 와이어프레임의 일러스트 자리. 실제 연동 시 src만 넘기면 된다.
 */
const meta = {
  title: 'Composite/ProductThumb',
  component: ProductThumb,
  args: { name: '한우 등심 1++ 300g', tone: 'red', size: 84, muted: false },
  argTypes: { tone: { control: 'select', options: ['red', 'green', 'blue', 'yellow', 'orange', 'purple', 'neutral'] } },
} satisfies Meta<typeof ProductThumb>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Muted: Story = { args: { muted: true } }

export const Tones: Story = {
  render: () => ({
    components: { ProductThumb },
    template: `<div style="display:flex;gap:8px;flex-wrap:wrap">
      <ProductThumb v-for="t in ['red','green','blue','yellow','orange','purple','neutral']" :key="t" :name="t" :tone="t" :size="64" />
    </div>`,
  }),
}
