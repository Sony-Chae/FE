<script setup lang="ts">
/**
 * AI 장보기 내역 한 건: [상태] 요청 문장 / 메뉴 · 상품 수 · 금액 / 만든 시각.
 * 작성 중(DRAFTING)인 초안만 [이 장바구니로 대화하기]로 이어서 고칠 수 있다.
 * 데이터: GET /api/ai-cart/drafts?cursor= (내역). 준비 실패(FAILED)는 목록에 없다. 요청 문장이 없는 옛 초안은 메뉴 이름이 제목이 된다.
 * 상태 → 배지는 여기 한 곳에서만 정한다.
 */
import type { DraftHistoryItem } from '@/types/domain'
import BaseBadge from '@/components/base/BaseBadge.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import { kstDateTime, won } from '@/utils/format'

defineProps<{
  item: DraftHistoryItem
}>()

const STATUS = {
  DRAFTING: { label: '작성 중', tone: 'brand-soft' },
  PREPARING: { label: '준비 중', tone: 'neutral' },
  COMMITTED: { label: '장바구니에 담음', tone: 'inverse' },
} as const
</script>

<template>
  <article class="draft-history">
    <div class="draft-history__head">
      <BaseBadge :tone="STATUS[item.status].tone">{{ STATUS[item.status].label }}</BaseBadge>
      <span class="draft-history__date tabular">{{ kstDateTime(item.createdAt) }}</span>
    </div>
    <strong class="draft-history__message">{{ item.message ?? `${item.menuNames.join(' · ')} 장보기` }}</strong>
    <span class="draft-history__meta">
      {{ item.menuNames.join(' · ') }}<template v-if="item.itemCount"> · {{ item.itemCount }}개 · {{ won(item.amount) }}</template>
    </span>
    <BaseButton v-if="item.status === 'DRAFTING'" variant="outline-brand" size="sm" block :to="{ path: '/ai-cart', query: { draftId: item.draftId } }">
      이 장바구니로 대화하기
    </BaseButton>
    <span v-else-if="item.status === 'PREPARING'" class="draft-history__note">준비되면 알림으로 알려드려요.</span>
  </article>
</template>

<style scoped>
.draft-history {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: 14px var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
}

.draft-history__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.draft-history__date,
.draft-history__meta,
.draft-history__note {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.draft-history__message {
  font-size: var(--text-lg);
}

.draft-history__message + .draft-history__meta {
  margin-bottom: var(--space-1);
}
</style>
