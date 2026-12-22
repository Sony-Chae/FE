<script setup lang="ts">
/**
 * AI 장보기 내역 — 작성 중·준비 중·담은 초안을 최신순으로 보여 준다 (준비 실패는 숨긴다).
 * 작성 중·담은 초안은 [AI 장바구니 보기]로 /ai-cart?draftId=&sheet=cart 에서 열고 같은 대화에서 이어서 고친다. [삭제]로 내역에서 지운다.
 * API: GET /api/ai-cart/drafts?cursor=&size= (api/aiCart.ts fetchDraftHistory), DELETE /api/ai-cart/drafts/{id} (deleteDraft)
 */
import BaseText from '@/components/base/BaseText.vue'
import { ref, useTemplateRef } from 'vue'
import PageLayout from '@/components/layout/PageLayout.vue'
import BaseLoading from '@/components/base/BaseLoading.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import DraftHistoryRow from '@/components/composite/DraftHistoryRow.vue'
import BottomSheet from '@/components/composite/BottomSheet.vue'
import { deleteDraft, fetchDraftHistory } from '@/api/aiCart'
import { toApiError } from '@/api/http'
import { AI_CART_CHAT_KEY } from '@/utils/aiCartDraft'
import type { DraftHistoryItem } from '@/types/domain'
import { useInfiniteList } from '@/composables/useInfiniteList'

const bottom = useTemplateRef<HTMLElement>('bottom')
const { items, loading, loaded, error, loadMore } = useInfiniteList(fetchDraftHistory, bottom)

/* ---------- 삭제: 되돌릴 수 없어 한 번 묻는다 ---------- */
const deleting = ref<DraftHistoryItem | null>(null)
const deleteOpen = ref(false)
const deleteBusy = ref(false)
const deleteError = ref('')
const askDelete = (item: DraftHistoryItem) => {
  deleting.value = item
  deleteError.value = ''
  deleteOpen.value = true
}
const confirmDelete = async () => {
  const target = deleting.value
  if (!target) return
  deleteBusy.value = true
  deleteError.value = ''
  try {
    await deleteDraft(target.draftId)
    items.value = items.value.filter((d) => d.draftId !== target.draftId)
    // AI 장보기 탭이 이어서 열려던 대화가 이 장바구니면 같이 지운다 (없는 장바구니를 열지 않게)
    const saved = JSON.parse(localStorage.getItem(AI_CART_CHAT_KEY) ?? 'null') as { draftId: number | null } | null
    if (saved?.draftId === target.draftId) localStorage.removeItem(AI_CART_CHAT_KEY)
    deleteOpen.value = false
  } catch (e) {
    deleteError.value = toApiError(e).message
  } finally {
    deleteBusy.value = false
  }
}
</script>

<template>
  <PageLayout background="surface">
    <template #header>
      <AppHeader title="AI 장보기 내역" back-fallback="/ai-cart" />
    </template>

    <div class="history">
      <div class="history__list">
        <DraftHistoryRow v-for="d in items" :key="d.draftId" :item="d" :disabled="deleteBusy" @delete="askDelete(d)" />
      </div>

      <template v-if="error">
        <StatusHero panel compact title="장보기 내역을 불러오지 못했어요" icon="refresh" tone="neutral">{{ error }}</StatusHero>
        <BaseButton size="md" block @click="loadMore">다시 불러오기</BaseButton>
      </template>
      <BaseLoading v-else-if="loading" :mode="items.length ? 'inline' : 'rows'" :count="4" label="장보기 내역을 불러오고 있어요" />
      <template v-else-if="loaded && !items.length">
        <BaseText as="p" variant="status">아직 AI 장보기 내역이 없어요.</BaseText>
        <BaseButton variant="outline-brand" size="md" block to="/ai-cart">AI 장보기 시작하기</BaseButton>
      </template>
      <div ref="bottom" aria-hidden="true" />
    </div>

    <BottomSheet v-model:open="deleteOpen" label="내역 삭제">
      <div class="history__sheet">
        <strong>이 장보기 내역을 지울까요?</strong>
        <BaseText as="span" variant="status">
          {{ deleting?.message ?? deleting?.menuNames.join(' · ') }} — 지우면 되돌릴 수 없어요. 이미 장바구니에 담은 상품은 그대로 남아요.
        </BaseText>
        <NoticeBanner v-if="deleteError" dot>{{ deleteError }}</NoticeBanner>
        <BaseButton :loading="deleteBusy" variant="outline-danger" block :disabled="deleteBusy" @click="confirmDelete">삭제</BaseButton>
        <BaseButton variant="ghost" size="md" block @click="deleteOpen = false">취소</BaseButton>
      </div>
    </BottomSheet>
  </PageLayout>
</template>

<style scoped>
.history,
.history__sheet {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.history__list {
  display: flex;
  flex-direction: column;
}
</style>
