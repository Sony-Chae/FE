<script setup lang="ts">
/**
 * AI 장보기 내역 한 건 (흰 페이지 위, 행 사이 구분선): [상태] 요청 문장 / 메뉴 · 상품 수 · 금액 / 만든 시각. 버튼은 오른쪽으로 모은다.
 * 작성 중(DRAFTING)·담은 것(COMMITTED)에는 버튼 셋이 붙는다 (2026-12-21):
 * [이 장바구니로 대화하기] → /ai-cart?draftId=, [AI 장바구니 보기] → 같은 화면에서 장바구니 시트를 연 채로 (&sheet=cart),
 * [삭제] → delete (화면이 확인 후 DELETE /api/ai-cart/drafts/{id}). 준비 중(PREPARING)은 버튼 없이 안내만.
 * 데이터: GET /api/ai-cart/drafts?cursor= (내역). 준비 실패(FAILED)는 목록에 없다. 요청 문장이 없는 옛 초안은 메뉴 이름이 제목이 된다.
 * 상태 → 배지는 여기 한 곳에서만 정한다.
 */
import type { DraftHistoryItem } from '@/types/domain'
import BaseBadge from '@/components/base/BaseBadge.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import { kstDateTime, won } from '@/utils/format'

withDefaults(
  defineProps<{
    item: DraftHistoryItem
    /** 지우는 중이라 버튼을 막을 때 */
    disabled?: boolean
  }>(),
  { disabled: false },
)

defineEmits<{
  /** [삭제] 눌림 → 화면이 확인을 받고 지운다 */
  delete: []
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
    <div v-if="item.status === 'DRAFTING' || item.status === 'COMMITTED'" class="draft-history__actions">
      <BaseButton variant="soft-brand" size="sm" :to="{ path: '/ai-cart', query: { draftId: item.draftId } }">
        이 장바구니로 대화하기
      </BaseButton>
      <BaseButton variant="soft" size="sm" :to="{ path: '/ai-cart', query: { draftId: item.draftId, sheet: 'cart' } }">
        AI 장바구니 보기
      </BaseButton>
      <BaseButton variant="soft-danger" size="sm" :disabled="disabled" @click="$emit('delete')">삭제</BaseButton>
    </div>
    <span v-else-if="item.status === 'PREPARING'" class="draft-history__note">준비되면 알림으로 알려드려요.</span>
  </article>
</template>

<style scoped>
.draft-history {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-4) 0;
}

.draft-history + .draft-history {
  border-top: 1px solid var(--color-border);
}

.draft-history__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.draft-history__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-2);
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
