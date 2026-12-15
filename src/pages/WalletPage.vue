<script setup lang="ts">
/**
 * P6 잔액 · 거래 내역 (하단 탭 "잔액")
 * 사용 가능한 잔액 + 거래 원장(충전 / 결제 / 환불 / 충전 취소), 커서 페이징.
 * API 미정 — 화면은 src/mocks/data.ts 목업으로 그린다.
 * 원장은 추가만 하는 테이블(wallet_ledger)이라, 행의 balanceAfter를 위아래로 이어 보면 잔액이 맞는지 확인할 수 있다.
 */
import { computed, ref } from 'vue'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseChip from '@/components/base/BaseChip.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import LedgerRow from '@/components/composite/LedgerRow.vue'
import type { LedgerType } from '@/types/domain'
import { ledger, walletEnough, won } from '@/mocks/data'
import { useNotificationStore } from '@/stores/notifications'
import { useRouter } from 'vue-router'

const router = useRouter()
const notifications = useNotificationStore()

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
const rows = computed(() => ledger.filter((e) => MATCH[filter.value].includes(e.type)))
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
      <strong class="wallet__balance tabular">{{ won(walletEnough.balance) }}</strong>
      <template #action><BaseButton size="sm" variant="kakao" to="/wallet/charge">충전하기</BaseButton></template>
    </SectionCard>

    <SectionCard>
      <LedgerRow v-for="e in rows" :key="e.id" :entry="e" />
      <p v-if="!rows.length" class="wallet__empty">내역이 없어요</p>
    </SectionCard>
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
