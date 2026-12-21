<script setup lang="ts">
/**
 * 쇼핑 화면(홈 피드 등)의 섹션 머리. 작은 초록 라벨 위에 큰 제목을 두고, 오른쪽에 "전체보기" 같은 링크를 둔다.
 * 카드 안의 작은 제목(마이·주문서)은 BaseText section 을 쓴다. 데이터 요청은 없다.
 */
import BaseText from './BaseText.vue'

withDefaults(
  defineProps<{
    /** 큰 제목 (예: "지금 할인 중") */
    title: string
    /** 제목 위 작은 초록 라벨 (예: "최근 3일 BEST") */
    eyebrow?: string
    /** 제목 요소 */
    as?: 'h1' | 'h2'
  }>(),
  { as: 'h2' },
)

defineSlots<{
  /** 오른쪽 링크·버튼 (예: 전체보기) */
  action?(): unknown
}>()
</script>

<template>
  <div class="section-heading">
    <div class="section-heading__text">
      <BaseText v-if="eyebrow" as="p" variant="eyebrow">{{ eyebrow }}</BaseText>
      <BaseText :as="as" variant="title">{{ title }}</BaseText>
    </div>
    <slot name="action" />
  </div>
</template>

<style scoped>
.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: var(--space-3);
}

.section-heading__text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-hairline);
}
</style>
