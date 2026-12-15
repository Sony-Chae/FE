<script setup lang="ts">
/**
 * 잠깐 떴다 사라지는 알림. 화면을 가리지 않고 방금 한 일의 결과를 알려 준다. (장바구니에 담았어요 · 보러 가기)
 * PageLayout의 footer 슬롯 안에 두면 하단 버튼 바로 위에 뜬다. 부모가 ref로 show()를 부른다.
 * 어느 화면에서든 떠야 하는 알림은 placement="top"으로 App.vue에 둔다. (쿠폰이 열렸어요 · 받으러 가기)
 * 사용자가 답해야 하는 일이면 BottomSheet, 계속 보여야 하는 안내면 NoticeBanner를 쓴다.
 */
import { onBeforeUnmount, ref } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import BaseIcon from './BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    /** 오른쪽 링크 글자 */
    actionLabel?: string
    /** 떠 있는 시간(ms) */
    duration?: number
    /** above-footer=하단 버튼 바로 위, top=화면 위쪽 헤더 아래에 고정 */
    placement?: 'above-footer' | 'top'
  }>(),
  { actionLabel: '보러 가기', duration: 4000, placement: 'above-footer' },
)

const message = ref('')
const to = ref<RouteLocationRaw>()
const label = ref('')
const done = ref(false)
/** 같은 문구를 연달아 띄워도 다시 나타나는 것처럼 보이게 한다 */
const shown = ref(0)
let timer: ReturnType<typeof setTimeout> | undefined

/**
 * 알림을 띄운다. 이미 떠 있으면 새 문구로 바꾸고 시간을 다시 잰다.
 * link를 주면 성공 알림(체크 + 오른쪽 링크), 없으면 문구만 띄운다 (실패 이유 등)
 * options.linkLabel: 이번 알림만 링크 글자를 바꾼다. options.done: 체크 아이콘을 쓸지 (기본은 link가 있을 때)
 */
const show = (text: string, link?: RouteLocationRaw, options: { linkLabel?: string; done?: boolean } = {}) => {
  clearTimeout(timer)
  message.value = text
  to.value = link
  label.value = options.linkLabel ?? props.actionLabel
  done.value = options.done ?? !!link
  shown.value++
  timer = setTimeout(() => {
    message.value = ''
  }, props.duration)
}
onBeforeUnmount(() => clearTimeout(timer))

defineExpose({ show })
</script>

<template>
  <!-- 스크린리더가 읽도록 role=status 자리는 항상 그려 둔다 -->
  <div class="base-toast" :class="`base-toast--${placement}`" role="status">
    <Transition name="toast">
      <div v-if="message" :key="shown" class="base-toast__box">
        <BaseIcon :name="done ? 'check' : 'alert'" :size="18" />
        <span class="base-toast__text">{{ message }}</span>
        <RouterLink v-if="to" :to="to" class="base-toast__action" @click="message = ''">{{ label }}</RouterLink>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.base-toast {
  pointer-events: none;
}

.base-toast--above-footer {
  position: absolute;
  right: var(--space-4);
  bottom: calc(100% + var(--space-3));
  left: var(--space-4);
}

.base-toast--top {
  position: fixed;
  top: calc(var(--size-header) + var(--space-3));
  left: 50%;
  z-index: var(--z-sticky);
  width: calc(min(100%, var(--app-max-width)) - 2 * var(--space-4));
  transform: translateX(-50%);
}

.base-toast__box {
  min-height: 52px;
  padding: var(--space-1) var(--space-4);
  display: flex;
  align-items: center;
  gap: var(--space-2);
  border-radius: var(--radius-md);
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
  font-size: var(--text-md);
  font-weight: var(--weight-bold);
  pointer-events: auto;
}

.base-toast__text {
  flex: 1 1 auto;
  min-width: 0;
  overflow-wrap: anywhere;
}

.base-toast__action {
  flex: none;
  min-height: var(--size-touch);
  display: flex;
  align-items: center;
  color: var(--color-highlight);
  text-decoration: none;
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity var(--duration-base) var(--ease-out),
    transform var(--duration-base) var(--ease-out);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(var(--space-3));
}

/* 새 알림으로 바뀔 때 이전 알림이 자리를 차지하지 않게 한다 */
.toast-leave-active {
  position: absolute;
  inset: 0;
}

@media (prefers-reduced-motion: reduce) {
  .toast-enter-active,
  .toast-leave-active {
    transition: none;
  }
}
</style>
