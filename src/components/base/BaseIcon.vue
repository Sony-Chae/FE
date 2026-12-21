<script setup lang="ts">
/**
 * 선 아이콘 세트. 와이어프레임에 쓰인 아이콘만 모아 두었다.
 * 색은 currentColor를 따르므로 부모의 color로 바꾼다.
 * 장식용이면 그대로 쓰고(aria-hidden), 의미가 있으면 label을 준다.
 */
import { computed } from 'vue'

export type IconName =
  | 'home'
  | 'clock'
  | 'ticket'
  | 'receipt'
  | 'cart'
  | 'back'
  | 'bell'
  | 'check'
  | 'close'
  | 'alert'
  | 'pin'
  | 'kakao'
  | 'wallet'
  | 'plus'
  | 'minus'
  | 'eye'
  | 'box'
  | 'user'
  | 'mic'
  | 'search'
  | 'send'
  | 'sparkle'
  | 'refresh'
  | 'info'

const props = withDefaults(
  defineProps<{
    /** 아이콘 이름 */
    name: IconName
    /** 한 변 크기(px) */
    size?: number
    /** 선 두께. 활성 상태 탭 아이콘은 2.2 */
    strokeWidth?: number
    /** 스크린리더용 이름. 없으면 장식으로 처리 */
    label?: string
  }>(),
  { size: 22, strokeWidth: 2 },
)

const PATHS: Record<IconName, string[]> = {
  home: ['M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],
  clock: ['M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16z', 'M12 9v4l2 2', 'M9 2h6'],
  ticket: ['M20 12V8H4v4a2 2 0 0 1 0 4v4h16v-4a2 2 0 0 1 0-4z'],
  receipt: ['M6 3h12v18l-3-2-3 2-3-2-3 2z', 'M9 8h6', 'M9 12h6'],
  cart: ['M3 4h2l2.4 11h11.2L21 7H6.2', 'M9 21.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', 'M18 21.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z'],
  back: ['M15 18l-6-6 6-6'],
  send: ['M5 12h14', 'M13 6l6 6-6 6'],
  sparkle: ['M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9z', 'M18 15v5', 'M15.5 17.5h5'],
  bell: ['M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9', 'M10 21h4'],
  check: ['M5 12l5 5 9-10'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  alert: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M12 7v6', 'M12 17h.01'],
  pin: ['M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z', 'M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  kakao: [],
  wallet: ['M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M3 10h18', 'M16 15h2'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  box: ['M3 7l9-4 9 4v10l-9 4-9-4z', 'M3 7l9 4 9-4', 'M12 11v10'],
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M20 20l-4-4'],
  refresh: ['M20 11a8 8 0 0 0-14.3-4.9L4 8', 'M4 3v5h5', 'M4 13a8 8 0 0 0 14.3 4.9L20 16', 'M20 21v-5h-5'],
  info: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M12 11v6', 'M12 7h.01'],
  user: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6'],
  mic: ['M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'],
}

const paths = computed(() => PATHS[props.name])
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    class="base-icon"
  >
    <path
      v-if="name === 'kakao'"
      d="M12 4C6.9 4 3 7.1 3 11c0 2.5 1.7 4.7 4.2 5.9L6.4 20l3.7-2.4c.6.1 1.2.1 1.9.1 5.1 0 9-3.1 9-7s-3.9-6.7-9-6.7z"
      fill="currentColor"
    />
    <path
      v-for="d in paths"
      v-else
      :key="d"
      :d="d"
      fill="none"
      stroke="currentColor"
      :stroke-width="strokeWidth"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>

<style scoped>
.base-icon {
  flex: 0 0 auto;
  display: block;
}
</style>
