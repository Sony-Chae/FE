<script setup lang="ts">
/**
 * 실시간 구매 알림 목록 (검은 카드). "지금 이웃들이 사는 중".
 * SSE로 받은 이벤트를 items 맨 앞에 넣고 최근 3개만 유지하면 된다.
 * role="log"라 스크린리더가 새 항목을 읽어 준다.
 */
import type { LiveFeedItem } from '@/types/domain'

withDefaults(
  defineProps<{
    items: LiveFeedItem[]
    title?: string
    /** 오른쪽 위 강조 문구 (예: "1위 망원동 42개") */
    highlight?: string
  }>(),
  { title: '지금 이웃들이 사는 중' },
)
</script>

<template>
  <section class="live-feed" :aria-label="title">
    <div class="live-feed__head">
      <span class="live-feed__title">{{ title }}</span>
      <span v-if="highlight" class="live-feed__highlight">{{ highlight }}</span>
    </div>
    <ul role="log" class="live-feed__list">
      <li v-for="item in items" :key="item.id" class="live-feed__item">
        <span class="live-feed__dot" aria-hidden="true" />
        <span class="live-feed__text"><strong>{{ item.region }}</strong>에서 {{ item.text }}</span>
        <span class="live-feed__ago">{{ item.ago }}</span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.live-feed {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
}

.live-feed__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.live-feed__title {
  font-size: var(--text-sm);
  font-weight: var(--weight-heavy);
}

.live-feed__highlight {
  font-size: var(--text-xs);
  font-weight: var(--weight-heavy);
  color: var(--color-highlight);
}

.live-feed__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.live-feed__item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: var(--text-sm);
}

.live-feed__dot {
  flex: 0 0 auto;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-highlight);
}

.live-feed__text {
  flex: 1 1 auto;
}

.live-feed__ago {
  font-size: var(--text-xs);
  color: var(--color-text-on-inverse-subtle);
}
</style>
