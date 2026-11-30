<script setup lang="ts">
/**
 * 남은 재고 진행 바. "37개 남았어요 · 300개 중 263개 판매".
 * remaining이 0이면 자동으로 매진 모양(회색 꽉 찬 바)으로 바뀐다.
 * SSE(/time-sales/{id}/live)로 remaining만 갱신하면 된다.
 */
import { computed } from 'vue'

const props = defineProps<{
  /** 남은 수량 */
  remaining: number
  /** 전체 수량 */
  total: number
  /** 오른쪽 보조 문구 덮어쓰기 (예: "오픈 3분 12초 만에") */
  caption?: string
}>()

const soldOut = computed(() => props.remaining <= 0)
const ratio = computed(() => (props.total ? props.remaining / props.total : 0))
</script>

<template>
  <div class="stock-bar" :class="{ 'stock-bar--sold-out': soldOut }">
    <div class="stock-bar__row">
      <span class="stock-bar__main">{{ soldOut ? `${total}개 모두 팔렸어요` : `${remaining}개 남았어요` }}</span>
      <span class="stock-bar__caption">{{ caption ?? `${total}개 중 ${total - remaining}개 판매` }}</span>
    </div>
    <div
      class="stock-bar__track"
      role="progressbar"
      :aria-valuenow="remaining"
      aria-valuemin="0"
      :aria-valuemax="total"
      aria-label="남은 재고"
    >
      <div class="stock-bar__fill" :style="{ width: soldOut ? '100%' : `${ratio * 100}%` }" />
    </div>
  </div>
</template>

<style scoped>
.stock-bar {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stock-bar__row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

.stock-bar__main {
  font-size: var(--text-lg);
  font-weight: var(--weight-black);
  color: var(--color-text-sale);
}

.stock-bar__caption {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.stock-bar__track {
  height: 12px;
  border-radius: 6px;
  background: var(--color-sale-track);
  overflow: hidden;
}

.stock-bar__fill {
  height: 100%;
  border-radius: 6px;
  background: var(--color-sale);
  transition: width var(--duration-base) var(--ease-out);
}

.stock-bar--sold-out .stock-bar__main {
  color: var(--color-text-primary);
}

.stock-bar--sold-out .stock-bar__fill {
  background: var(--color-text-muted);
}
</style>
