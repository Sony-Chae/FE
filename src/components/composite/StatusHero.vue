<script setup lang="ts">
/**
 * 결과 화면 가운데 정렬 블록: 원형 아이콘 + 제목 + 설명.
 * tone: sale(실패·거절), brand(완료·안심), neutral(확인 중·만료처럼 아직 결론이 없거나 중립인 상태)
 * 충전 실패, 주문서 만료 시트 등 "무슨 일이 일어났는지" 알려 주는 곳에 쓴다.
 * 결제 성공처럼 축하하는 큰 히어로는 페이지에서 직접 구성한다.
 */
import BaseIcon, { type IconName } from '@/components/base/BaseIcon.vue'

withDefaults(
  defineProps<{
    title: string
    icon?: IconName
    tone?: 'sale' | 'brand' | 'neutral'
    /** 아이콘 원 크기(px) */
    size?: number
  }>(),
  { icon: 'alert', tone: 'sale', size: 96 },
)

defineSlots<{
  /** 설명 문단 */
  default?(): unknown
}>()
</script>

<template>
  <div class="status-hero" :class="`status-hero--${tone}`">
    <div class="status-hero__icon" :style="{ width: `${size}px`, height: `${size}px` }">
      <BaseIcon :name="icon" :size="size * 0.45" :stroke-width="2.4" />
    </div>
    <h1 class="status-hero__title">{{ title }}</h1>
    <p v-if="$slots.default" class="status-hero__desc"><slot /></p>
  </div>
</template>

<style scoped>
.status-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  text-align: center;
}

.status-hero__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.status-hero--sale .status-hero__icon {
  background: var(--color-bg-sale-soft);
  color: var(--color-sale);
}

.status-hero--brand .status-hero__icon {
  background: var(--color-bg-brand-soft);
  color: var(--color-brand);
}

.status-hero--neutral .status-hero__icon {
  background: var(--color-bg-disabled);
  color: var(--color-text-muted);
}

.status-hero__title {
  font-size: var(--text-3xl);
  font-weight: var(--weight-black);
}

.status-hero__desc {
  font-size: var(--text-md);
  line-height: 1.55;
  color: var(--color-text-secondary);
}
</style>
