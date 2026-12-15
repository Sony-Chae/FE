import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import BaseChip from './BaseChip.vue'
import SwipeRow from './SwipeRow.vue'

/**
 * 옆으로 밀어 넘기는 한 줄. 화면보다 긴 탭·칩 목록을 감싼다 (한 장씩 멈추는 배너는 BaseCarousel).
 * - 더 볼 것이 남은 쪽 끝이 흐려져서 넘길 수 있다는 것을 알 수 있다.
 * - 터치는 브라우저 스크롤 그대로, 마우스는 끌어서 넘긴다.
 * - active가 바뀌면 선택된 항목(aria-selected·aria-pressed)을 가운데로 옮긴다.
 */
const meta = {
  title: 'Base/SwipeRow',
  component: SwipeRow,
  render: () => ({
    components: { SwipeRow, BaseChip },
    setup: () => ({ picked: ref(1) }),
    template: `<SwipeRow :active="picked" style="width:320px;gap:6px">
      <BaseChip v-for="i in 10" :key="i" :selected="picked === i" @click="picked = i">항목 {{ i }}</BaseChip>
    </SwipeRow>`,
  }),
} satisfies Meta<typeof SwipeRow>

export default meta
type Story = StoryObj<typeof meta>

/** 밀어서 넘기고, 누르면 가운데로 온다 */
export const Default: Story = {}
