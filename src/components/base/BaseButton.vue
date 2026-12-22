<script setup lang="ts">
/**
 * 모든 버튼의 기본형. `to`를 주면 RouterLink(<a>)로, `href`를 주면 새 탭으로 여는 외부 링크(<a>)로,
 * 둘 다 없으면 <button>으로 렌더링한다.
 * 앱 안 이동이면 to, 외부 페이지(토스 영수증 등)면 href, 동작(API 호출 등)이면 @click을 쓴다.
 *
 * variant 선택 기준:
 * - primary: 일반 주요 행동 (결제하기, 이 주소로 받을게요)
 * - sale: 타임세일 구매 행동 (지금 구매, 다시 구매하기)
 * - outline: 보조 행동 (쇼핑 계속하기, 알림 받기)
 * - outline-danger: 되돌리기 어려운 행동 (주문 취소)
 * - soft / soft-brand / soft-danger: 한 줄에 놓이는 작은 버튼(sm)의 보조 · 브랜드 · 위험 행동. 테두리 대신 옅은 색을 채운다
 *   (그 자리에는 outline 계열을 쓰지 않는다. 테두리 두께·색 차이가 작은 크기에서 일관성 없어 보인다 — check:ui 가 막는다.
 *   꽉 찬(block) 작은 버튼은 흰 바탕 + 테두리 outline 을 쓴다)
 * - ghost: 텍스트 링크형 (홈으로, 둘러보기)
 * - info: 일반(비 타임세일) 쿠폰처럼 파란 계열 행동
 * - kakao: 카카오 로그인 전용
 */
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'

const props = withDefaults(
  defineProps<{
    /** 시각적 위계 */
    variant?: 'primary' | 'sale' | 'info' | 'outline' | 'outline-brand' | 'outline-danger' | 'soft' | 'soft-brand' | 'soft-danger' | 'ghost' | 'kakao' | 'accent' | 'muted' | 'link' | 'category' | 'on-brand' | 'promo'
    /** sm=40px(카드 안, promo 는 쿠폰 티켓용 32px), md=48px, lg=52px(페이지 CTA) */
    size?: 'sm' | 'md' | 'lg'
    /** 부모 너비를 꽉 채움 */
    block?: boolean
    /** 비활성. 오픈 전·매진 등 */
    disabled?: boolean
    /** 요청 처리 중: 진행 표시와 aria-busy, 중복 클릭 방지 */
    loading?: boolean
    /** 이동할 라우트. 주면 링크로 렌더링 */
    to?: RouteLocationRaw
    /** 외부 주소. 주면 새 탭으로 여는 링크로 렌더링 (예: 토스 영수증) */
    href?: string
    /** <button>일 때 type */
    type?: 'button' | 'submit'
  }>(),
  { variant: 'primary', size: 'lg', block: false, disabled: false, loading: false, type: 'button' },
)

defineEmits<{
  /** 버튼을 눌렀을 때 (to가 없을 때만 의미 있음) */
  click: [event: MouseEvent]
}>()

defineSlots<{
  /** 버튼 라벨 */
  default(): unknown
  /** 라벨 앞 아이콘 */
  icon?(): unknown
}>()

const classes = computed(() => [
  'base-button',
  `base-button--${props.variant}`,
  `base-button--${props.size}`,
  { 'base-button--block': props.block, 'base-button--disabled': props.disabled || props.loading, 'base-button--loading': props.loading },
])
</script>

<template>
  <RouterLink v-if="to && !disabled && !loading" :to="to" :class="classes">
    <slot name="icon" />
    <slot />
  </RouterLink>
  <a v-else-if="href && !disabled && !loading" :href="href" target="_blank" rel="noopener noreferrer" :class="classes">
    <slot name="icon" />
    <slot />
  </a>
  <button v-else :type="type" :class="classes" :disabled="disabled || loading" :aria-busy="loading || undefined" @click="$emit('click', $event)">
    <span v-if="loading" class="base-button__spinner" aria-hidden="true" />
    <slot v-else name="icon" />
    <slot />
  </button>
</template>

<style scoped>
.base-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: 0 var(--space-4);
  border: 0;
  border-radius: var(--radius-md);
  font-weight: var(--weight-heavy);
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
  transition:
    transform var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast);
}

/* 터치 기기에는 hover가 없으므로 눌림은 :active로 표현 */
.base-button:active:not(:disabled) {
  transform: scale(0.98);
}

.base-button--sm {
  position: relative;
  height: var(--size-btn-sm);
  padding: 0 var(--space-3);
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
}

.base-button--md {
  height: var(--size-btn-md);
  font-size: var(--text-md);
}

.base-button--lg {
  height: var(--size-btn-lg);
  font-size: var(--text-lg);
  font-weight: var(--weight-black);
}

.base-button--block {
  display: flex;
  width: 100%;
}

.base-button--primary {
  background: var(--color-brand);
  color: var(--color-text-on-brand);
}

.base-button--primary:active {
  background: var(--color-brand-pressed);
}

.base-button--sale {
  background: var(--color-sale);
  color: var(--color-text-on-brand);
}

.base-button--sale:active {
  background: var(--color-sale-pressed);
}

.base-button--info {
  background: var(--color-info);
  color: var(--color-text-on-brand);
}

.base-button--outline {
  background: var(--color-bg-surface);
  color: var(--color-text-primary);
  border: 1px solid var(--color-border-dashed);
}

.base-button--outline-brand {
  background: var(--color-bg-surface);
  color: var(--color-text-brand);
  border: 2px solid var(--color-brand);
}

.base-button--outline-danger {
  background: var(--color-bg-surface);
  color: var(--color-text-danger);
  border: 2px solid var(--color-sale);
}

.base-button--soft {
  background: var(--color-bg-neutral-soft);
  color: var(--color-text-primary);
}

.base-button--soft-brand {
  background: var(--color-bg-brand-soft);
  color: var(--color-text-brand);
}

.base-button--soft-danger {
  background: var(--color-bg-danger-soft);
  color: var(--color-text-danger);
}

.base-button--ghost {
  background: transparent;
  color: var(--color-text-secondary);
  font-weight: var(--weight-bold);
}

.base-button--kakao {
  background: var(--color-kakao);
  color: var(--color-kakao-label);
}

.base-button--disabled,
.base-button:disabled {
  background: var(--color-bg-disabled);
  color: var(--color-text-muted);
  border-color: transparent;
  cursor: not-allowed;
}

.base-button--accent {
  height: auto;
  min-height: var(--size-touch);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-full);
  background: var(--wallet-glow);
  color: var(--color-text-primary);
  font-weight: var(--weight-bold);
}

.base-button--on-brand {
  background: transparent;
  color: var(--color-text-on-brand-muted);
  font-weight: var(--weight-bold);
}

.base-button--muted,
.base-button--category,
.base-button--link {
  height: auto;
  min-width: var(--size-touch);
  padding: 0;
  background: transparent;
  color: var(--color-text-brand);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
}

.base-button--category {
  font-weight: inherit;
  white-space: normal;
}

.base-button--category,
.base-button--muted {
  min-height: var(--size-touch);
}

.base-button--muted {
  color: var(--color-text-muted);
}

.base-button--link {
  position: relative;
}

.base-button--sm::after,
.base-button--link::after {
  position: absolute;
  content: '';
  inset-inline: 0;
  top: 50%;
  height: var(--size-touch);
  transform: translateY(-50%);
}

.base-button--promo {
  gap: var(--space-1);
  height: var(--size-touch);
  padding: 0 var(--space-3-5);
  border-radius: var(--radius-sm);
  background: var(--color-promo-ink);
  color: var(--color-promo);
  font-weight: var(--weight-black);
}

/* 쿠폰 티켓 안 (sm): 작게. 누르는 영역은 sm 의 ::after 가 44px 로 채운다 */
.base-button--promo.base-button--sm {
  height: var(--size-btn-compact);
  padding: 0 var(--space-3);
  font-size: var(--text-sm);
  font-weight: var(--weight-heavy);
}

.base-button--promo:disabled {
  background: var(--color-promo-ink);
  color: var(--color-promo);
  opacity: 0.6;
  cursor: default;
}
.base-button--loading:disabled { cursor: progress; }

.base-button__spinner {
  flex: none;
  width: var(--space-4);
  height: var(--space-4);
  border: var(--space-half) solid currentcolor;
  border-right-color: transparent;
  border-radius: var(--radius-full);
  animation: button-spin 0.8s linear infinite;
}

@keyframes button-spin { to { transform: rotate(360deg); } }

@media (prefers-reduced-motion: reduce) {
  .base-button__spinner { animation: none; }
}
</style>
