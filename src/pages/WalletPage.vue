<script setup lang="ts">
/**
 * P6 잔액 · 거래 내역 (하단 탭 "지갑")
 *
 * 원장(wallet_ledger)은 **추가만 하는 테이블**이라 행의 `balanceAfter` 를 위아래로 이어 보면
 * 잔액이 맞는지 눈으로 확인할 수 있다. 그래서 금액을 다시 계산하지 않고 서버 값을 그대로 쓴다.
 *
 * 제목은 서버가 주지 않는다 — `refType`·`refId`(무엇 때문에 생긴 줄인지)로 만든다.
 *
 * API: GET /api/wallet · GET /api/wallet/ledger?cursor=&size=
 */
import BaseText from '@/components/base/BaseText.vue'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import BaseLoading from '@/components/base/BaseLoading.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseTabs from '@/components/base/BaseTabs.vue'
import LedgerRow from '@/components/composite/LedgerRow.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import { fetchLedger, fetchWallet } from '@/api/wallet'
import { toApiError } from '@/api/http'
import type { LedgerEntry, LedgerResponse, LedgerType } from '@/types/domain'
import WalletBalanceCard from '@/components/composite/WalletBalanceCard.vue'
import { useNotificationStore } from '@/stores/notifications'

const router = useRouter()
const notifications = useNotificationStore()

const balance = ref(0)
const balanceLoading = ref(true)
const balanceReady = ref(false)
const entries = ref<LedgerEntry[]>([])
const cursor = ref<string | null>(null)
const hasNext = ref(false)
const loading = ref(false)
const error = ref('')

/** 무엇 때문에 생긴 줄인지로 제목을 만든다 (서버는 제목을 주지 않는다) */
const titleOf = (e: LedgerResponse) =>
  e.refType === 'ORDER'
    ? `주문 ${e.refId} ${e.type === 'REFUND' ? '환불' : '결제'}`
    : e.type === 'CHARGE'
      ? '토스 충전'
      : '충전 취소'

const toEntry = (e: LedgerResponse): LedgerEntry => ({
  id: e.ledgerId,
  type: e.type,
  title: titleOf(e),
  amount: e.amount,
  balanceAfter: e.balanceAfter,
  createdAt: e.createdAt,
})

const loadMore = async () => {
  if (loading.value) return
  loading.value = true
  try {
    const page = await fetchLedger(cursor.value ?? undefined)
    entries.value.push(...page.content.map(toEntry))
    cursor.value = page.nextCursor
    hasNext.value = page.hasNext
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    loading.value = false
  }
}

const load = async () => {
  balanceLoading.value = true
  error.value = ''
  try {
    balance.value = (await fetchWallet()).balance
    balanceReady.value = true
  } catch (e) {
    balanceReady.value = false
    error.value = toApiError(e).message
  } finally {
    balanceLoading.value = false
  }
  await loadMore()
}
load()

type Filter = 'all' | 'charge' | 'pay'
const filter = ref<Filter>('all')
const filters: { key: Filter; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'charge', label: '충전' },
  { key: 'pay', label: '결제·환불' },
]
const MATCH: Record<Filter, LedgerType[]> = {
  all: ['CHARGE', 'PAYMENT', 'REFUND', 'CHARGE_CANCEL'],
  charge: ['CHARGE', 'CHARGE_CANCEL'],
  pay: ['PAYMENT', 'REFUND'],
}
/** 서버는 종류별 조회를 주지 않는다 — 받아 온 범위 안에서 거른다 */
const rows = computed(() => entries.value.filter((e) => MATCH[filter.value].includes(e.type)))
</script>

<template>
  <PageLayout background="surface">
    <template #header>
      <AppHeader variant="title" title="지갑" show-notice :notice-count="notifications.unread" @notice-click="router.push('/notifications')">
      </AppHeader>
    </template>

    <WalletBalanceCard :balance="balance" :loading="balanceLoading" :unavailable="!balanceReady" />

    <BaseText as="h2" variant="section" class="wallet__title">거래 내역</BaseText>
    <BaseTabs :model-value="filter" :tabs="filters" label="거래 내역 종류" segmented @update:model-value="filter = $event as Filter" />

    <section class="wallet__ledger" aria-label="거래 내역">
      <LedgerRow v-for="e in rows" :key="e.id" :entry="e" />
      <BaseText v-if="!balanceLoading && !loading && !error && !rows.length" as="p" variant="caption" center>내역이 없어요</BaseText>
    </section>

    <NoticeBanner v-if="error" dot>{{ error }}</NoticeBanner>
    <BaseButton v-if="error" variant="outline" size="md" block :loading="balanceLoading || loading" @click="load">다시 불러오기</BaseButton>
    <BaseLoading v-if="loading" :mode="entries.length ? 'inline' : 'rows'" label="내역을 불러오고 있어요" />
    <BaseButton v-if="hasNext" variant="ghost" size="md" block :loading="loading" @click="loadMore">더 보기</BaseButton>

    <template #footer><BottomTabBar /></template>
  </PageLayout>
</template>

<style scoped>
.wallet__title {
  margin-top: var(--space-3);
}

.wallet__ledger {
  display: flex;
  flex-direction: column;
}
</style>
