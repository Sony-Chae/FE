<script setup lang="ts">
/**
 * P6 잔액 · 거래 내역 (하단 탭 "잔액")
 *
 * 원장(wallet_ledger)은 **추가만 하는 테이블**이라 행의 `balanceAfter` 를 위아래로 이어 보면
 * 잔액이 맞는지 눈으로 확인할 수 있다. 그래서 금액을 다시 계산하지 않고 서버 값을 그대로 쓴다.
 *
 * 제목은 서버가 주지 않는다 — `refType`·`refId`(무엇 때문에 생긴 줄인지)로 만든다.
 *
 * API: GET /api/wallet · GET /api/wallet/ledger?cursor=&size=
 */
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseChip from '@/components/base/BaseChip.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import LedgerRow from '@/components/composite/LedgerRow.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import { fetchLedger, fetchWallet } from '@/api/wallet'
import { toApiError } from '@/api/http'
import type { LedgerEntry, LedgerResponse, LedgerType } from '@/types/domain'
import { won } from '@/utils/format'
import { useNotificationStore } from '@/stores/notifications'

const router = useRouter()
const notifications = useNotificationStore()

const balance = ref(0)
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
  try {
    balance.value = (await fetchWallet()).balance
  } catch (e) {
    error.value = toApiError(e).message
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
  <PageLayout>
    <template #header>
      <AppHeader variant="title" title="잔액" show-notice :notice-count="notifications.unread" @notice-click="router.push('/notifications')">
        <div class="wallet__filters">
          <BaseChip v-for="f in filters" :key="f.key" :selected="filter === f.key" @click="filter = f.key">{{ f.label }}</BaseChip>
        </div>
      </AppHeader>
    </template>

    <SectionCard tone="inverse" direction="row">
      <span class="wallet__label">사용 가능한 잔액</span>
      <strong class="wallet__balance tabular">{{ won(balance) }}</strong>
      <template #action><BaseButton size="sm" variant="kakao" to="/wallet/charge">충전하기</BaseButton></template>
    </SectionCard>

    <SectionCard>
      <LedgerRow v-for="e in rows" :key="e.id" :entry="e" />
      <p v-if="!rows.length" class="wallet__empty">내역이 없어요</p>
    </SectionCard>

    <NoticeBanner v-if="error" dot>{{ error }}</NoticeBanner>
    <BaseButton v-if="hasNext" variant="ghost" size="md" block :disabled="loading" @click="loadMore">더 보기</BaseButton>
    <p class="wallet__more">아래로 내리면 이전 내역을 더 불러와요</p>

    <template #footer><BottomTabBar /></template>
  </PageLayout>
</template>

<style scoped>
.wallet__filters {
  display: flex;
  gap: 6px;
}

.wallet__label {
  display: block;
  font-size: var(--text-xs);
  color: var(--color-text-on-inverse-muted);
}

.wallet__balance {
  font-size: var(--text-3xl);
  font-weight: var(--weight-black);
}

.wallet__empty,
.wallet__more {
  text-align: center;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
</style>
