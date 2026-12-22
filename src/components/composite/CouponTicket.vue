<script setup lang="ts">
/**
 * 쿠폰함·발급·홈 배너가 공유하는 절취선과 장식용 바코드. 금액과 발급 상태는 부모에서 제공한다.
 */
defineProps<{
  /** 홈 배너는 상하 원형 홈과 넓은 간격 사용 */
  banner?: boolean
  /** C안 홈 배너: 절취선과 바코드 없는 살구 크림 바탕 */
  minimal?: boolean
  /** 쿠폰함에서는 흰 종이를 사용 */
  owned?: boolean
}>()

defineSlots<{
  /** 쿠폰 내용 */
  default(): unknown
  /** 금액, 동작 또는 상태 */
  stub?(): unknown
}>()
</script>

<template>
  <div class="ticket" :class="{ 'ticket--banner': banner, 'ticket--owned': owned, 'ticket--minimal': minimal }">
    <slot />
    <div v-if="!minimal" class="ticket__cut" aria-hidden="true" />
    <div v-if="$slots.stub" class="ticket__side"><slot name="stub" /></div>
  </div>
</template>

<style scoped>
.ticket {
  --stub: var(--size-ticket-stub);
  --hole: var(--space-2);

  display: flex;
  width: 100%;
  color: var(--color-promo-ink);
  background: var(--ticket-paper);
  border-radius: var(--radius-lg);
  overflow: hidden;
  mask-image: radial-gradient(circle at calc(100% - var(--stub) + var(--cut-offset, 0px)) 0, transparent var(--hole), var(--color-bg-surface) calc(var(--hole) + 1px)),
    radial-gradient(circle at calc(100% - var(--stub) + var(--cut-offset, 0px)) 100%, transparent var(--hole), var(--color-bg-surface) calc(var(--hole) + 1px));
  mask-composite: intersect;
}

.ticket--minimal {
  background: var(--color-bg-coupon-banner);
  color: var(--color-text-brand-strong);
  border-radius: var(--radius-xl);
  mask-image: none;
}

.ticket--owned {
  color: inherit;
  background: var(--color-bg-surface);
}

.ticket--banner {
  --hole: var(--space-2-5);
  --cut-offset: -3px;

  min-height: 148px;
  border-radius: var(--radius-xl);
}

.ticket__cut {
  margin: var(--space-3) 0;
  border-left: 1px dashed var(--color-promo-dashed);
}

.ticket--owned .ticket__cut {
  border-color: var(--color-border-dashed);
}

.ticket__side {
  display: flex;
  flex: 0 0 var(--stub);
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  background: var(--ticket-stub);
  text-align: center;
}

.ticket--banner .ticket__cut {
  margin: var(--space-3-5) 0;
}

.ticket--banner .ticket__side {
  gap: var(--space-1-5);
}

.ticket:not(.ticket--owned, .ticket--banner) .ticket__side {
  padding: 0 var(--space-2);
}

.ticket__side::before {
  content: '';
  width: 68px;
  height: 16px;
  opacity: 0.44;
  background: repeating-linear-gradient(90deg, currentcolor 0 2px, transparent 2px 4px, currentcolor 4px 5px, transparent 5px 7px, currentcolor 7px 10px, transparent 10px 11px);
}
</style>
