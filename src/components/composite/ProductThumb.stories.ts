import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ProductThumb from './ProductThumb.vue'

/**
 * 상품 썸네일. 이미지가 없으면 톤 배경 + 상품명 첫 글자를 보여 준다.
 * 이미지 주소가 깨져 있어도 첫 글자로 대신한다. fluid면 size 대신 부모 너비에 맞춘 정사각형이 된다.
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
/** 부모 너비를 채운다 (2열 상품 목록) */
export const Fluid: Story = { args: { fluid: true } }
/** 이미지를 못 불러오면 첫 글자로 대신한다 */
export const BrokenImage: Story = { args: { src: '/not-found.jpg' } }

export const Tones: Story = {
  render: () => ({
    components: { ProductThumb },
    template: `<div style="display:flex;gap:8px;flex-wrap:wrap">
      <ProductThumb v-for="t in ['red','green','blue','yellow','orange','purple','neutral']" :key="t" :name="t" :tone="t" :size="64" />
    </div>`,
  }),
}

export const Hero: Story = { args: { hero: true, size: 260 } }
