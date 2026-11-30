<script setup lang="ts">
/**
 * 동시 조회수 알약: "● 지금 42명이 보고 있어요". 상품 상세 이미지 왼쪽 아래에 겹쳐 둔다.
 * 초록 점(--color-live)은 실시간 값이라는 표시. count가 바뀌면 aria-live로 스크린리더가 읽는다.
 *
 * 데이터: 상세 화면이 15초마다 POST /api/products/{id}/viewers/heartbeat → 응답 viewerCount
 * 서버는 Redis ZSET(viewers:{productId})에 (세션, 현재 시각)을 넣고 30초 지난 세션을 지운 뒤 ZCARD로 센다.
 * 최근 30초 기준 근사치라 화면을 떠나면 30초 안에 숫자에서 빠진다.
 * minToShow보다 적으면 숨긴다 ("1명이 보고 있어요"는 오히려 인기 없어 보임).
 */
withDefaults(
  defineProps<{
    /** 지금 보고 있는 사람 수 */
    count: number
    /** 이 수 미만이면 표시하지 않음 */
    minToShow?: number
  }>(),
  { minToShow: 2 },
)
</script>

<template>
  <span v-if="count >= minToShow" class="viewer-badge" role="status" aria-live="polite">
    <span class="viewer-badge__dot" aria-hidden="true" />
    지금 <strong class="tabular">{{ count.toLocaleString('ko-KR') }}</strong>명이 보고 있어요
  </span>
</template>

<style scoped>
.viewer-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: 7px var(--space-3);
  border-radius: var(--radius-full);
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
}

.viewer-badge__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-live);
  animation: viewer-pulse 1.6s var(--ease-out) infinite;
}

@keyframes viewer-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
}

@media (prefers-reduced-motion: reduce) {
  .viewer-badge__dot { animation: none; }
}
</style>
