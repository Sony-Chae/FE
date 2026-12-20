<script setup lang="ts">
/**
 * AI 장보기 내역 — 작성 중·준비 중·담은 초안을 최신순으로 보여 준다 (준비 실패는 숨긴다).
 * 작성 중인 초안만 [이 장바구니로 대화하기]로 /ai-cart?draftId= 에서 이어서 고친다.
 * API: GET /api/ai-cart/drafts?cursor=&size= (api/aiCart.ts fetchDraftHistory)
 */
import { useTemplateRef } from 'vue'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import DraftHistoryRow from '@/components/composite/DraftHistoryRow.vue'
import { fetchDraftHistory } from '@/api/aiCart'
import { useInfiniteList } from '@/composables/useInfiniteList'

const bottom = useTemplateRef<HTMLElement>('bottom')
const { items, loading, loaded, error, loadMore } = useInfiniteList(fetchDraftHistory, bottom)
</script>

<template>
  <PageLayout>
    <template #header>
      <AppHeader title="AI 장보기 내역" back-fallback="/ai-cart" />
    </template>

    <div class="history">
      <DraftHistoryRow v-for="d in items" :key="d.draftId" :item="d" />

      <template v-if="error">
        <NoticeBanner dot>{{ error }}</NoticeBanner>
        <BaseButton variant="outline" size="md" block @click="loadMore">다시 시도</BaseButton>
      </template>
      <p v-else-if="loading" class="history__status" role="status">불러오는 중…</p>
      <template v-else-if="loaded && !items.length">
        <p class="history__status">아직 AI 장보기 내역이 없어요.</p>
        <BaseButton variant="outline-brand" size="md" block to="/ai-cart">AI 장보기 시작하기</BaseButton>
      </template>
      <div ref="bottom" aria-hidden="true" />
    </div>
  </PageLayout>
</template>

<style scoped>
.history {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.history__status {
  padding: var(--space-8) 0;
  text-align: center;
  color: var(--color-text-muted);
}
</style>
