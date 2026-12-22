<script setup lang="ts">
/**
 * 조회 중 레이아웃을 유지하는 공통 로딩. API 호출 없이 카드·행·상세 스켈레톤과 추가 조회 표시를 제공한다.
 */
import { computed } from 'vue'
const props = withDefaults(defineProps<{
  /** cards=2열 카드, rows=목록 행, detail=상세, inline=작은 진행 표시 */
  mode?: 'cards' | 'rows' | 'detail' | 'inline'
  /** 기다리는 작업을 설명하는 접근성 문구 */
  label?: string
  /** 자리 표시 개수 (최대 8개) */
  count?: number
}>(), { mode: 'inline', label: '불러오는 중이에요', count: 3 })
const blocks = computed(() => Math.min(8, Math.max(1, Math.floor(props.count))))
</script>

<template>
  <div class="base-loading" :class="`base-loading--${mode}`" role="status" aria-live="polite" aria-busy="true">
    <template v-if="mode === 'inline'">
      <span class="base-loading__spinner" aria-hidden="true" />
      <span>{{ label }}</span>
    </template>
    <template v-else>
      <span class="sr-only">{{ label }}</span>
      <div v-for="n in mode === 'detail' ? 1 : blocks" :key="n" class="base-loading__item" aria-hidden="true">
        <span class="base-loading__image base-loading__surface" />
        <div class="base-loading__lines">
          <span class="base-loading__line base-loading__surface" />
          <span class="base-loading__line base-loading__line--short base-loading__surface" />
          <span v-if="mode !== 'cards'" class="base-loading__line base-loading__line--price base-loading__surface" />
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.base-loading {
  width: 100%;
  color: var(--color-text-muted);
}

.base-loading--inline {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-5) var(--space-3);
  font-size: var(--text-sm);
}

.base-loading__spinner {
  flex: none;
  width: var(--space-4);
  height: var(--space-4);
  border: var(--space-half) solid var(--color-border-brand-dashed);
  border-top-color: var(--color-brand);
  border-radius: var(--radius-full);
  animation: loading-spin 0.9s linear infinite;
}

.base-loading--cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-5) var(--space-2-5);
}

.base-loading__item,
.base-loading__lines {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}

.base-loading__surface {
  display: block;
  background: var(--color-bg-skeleton);
  border-radius: var(--radius-xs);
  animation: loading-pulse 1.6s ease-in-out infinite;
}

.base-loading__image {
  width: 100%;
  aspect-ratio: 1;
  border-radius: var(--radius-lg);
}

.base-loading__line {
  width: 88%;
  height: var(--space-3-5);
}

.base-loading__line--short { width: 60%; }
.base-loading__line--price { width: 38%; }

.base-loading--rows {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-3) 0;
}

.base-loading--rows .base-loading__item {
  flex-direction: row;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) 0;
}

.base-loading--rows .base-loading__image {
  flex: none;
  width: var(--space-18);
}

.base-loading--rows .base-loading__lines {
  flex: 1;
  gap: var(--space-3);
}

.base-loading--detail {
  padding: var(--space-4);
}

.base-loading--detail .base-loading__image {
  aspect-ratio: 4 / 3;
  margin-bottom: var(--space-4);
}

.base-loading--detail .base-loading__lines {
  gap: var(--space-4);
  padding: var(--space-3) 0;
}

@keyframes loading-spin { to { transform: rotate(360deg); } }

@keyframes loading-pulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }

@media (prefers-reduced-motion: reduce) {
  .base-loading__spinner,
  .base-loading__surface { animation: none; }
}
</style>
