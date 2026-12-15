<script setup lang="ts">
/**
 * 09 주문 상세 · 취소
 * 취소하면 환불 + 재고·쿠폰 복구. 같은 주문을 다시 취소해도 처음 결과가 그대로 온다 (중복 환불 없음).
 * API 미정 — 화면은 src/mocks/data.ts 목업으로 그린다.
 * 배송 단계 기본안: 결제 완료 → 배송 준비 → 배송 중 → 도착. 배송 준비 전까지만 취소
 */
import { computed, ref } from 'vue'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseBadge from '@/components/base/BaseBadge.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import OrderStepper from '@/components/composite/OrderStepper.vue'
import OrderItemRow from '@/components/composite/OrderItemRow.vue'
import BottomSheet from '@/components/composite/BottomSheet.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import { orderSteps, paidOrder, won } from '@/mocks/data'
import { useNotificationStore } from '@/stores/notifications'
import { useRouter } from 'vue-router'

const router = useRouter()
const notifications = useNotificationStore()

const order = ref({ ...paidOrder })
const a = computed(() => order.value.amounts)
/** 배송 준비 전(PAID이고 deliveryStatus 없음)까지만 취소 가능 */
const cancellable = computed(() => order.value.status === 'PAID' && !order.value.deliveryStatus)
const confirmOpen = ref(false)

const cancel = () => {
  // TODO: 주문 취소 요청 → 응답으로 다시 그린다 (API 확정 후)
  order.value = { ...order.value, status: 'CANCELED' }
  confirmOpen.value = false
}
</script>

<template>
  <PageLayout>
    <template #header><AppHeader title="주문 상세" back-to="/orders" show-notice :notice-count="notifications.unread" @notice-click="router.push('/notifications')" /></template>

    <SectionCard>
      <div class="detail__top">
        <span class="detail__muted">11.29 15:00 · 주문번호 {{ order.orderId }}</span>
        <BaseBadge :tone="order.status === 'PAID' ? 'brand-soft' : 'neutral'" shape="pill">
          {{ order.status === 'PAID' ? '결제 완료' : '주문 취소' }}
        </BaseBadge>
      </div>
      <OrderStepper v-if="order.status === 'PAID'" :steps="orderSteps" class="detail__stepper" />
    </SectionCard>

    <SectionCard class="detail__items">
      <OrderItemRow v-for="i in order.items" :key="i.productId" :item="i" />
    </SectionCard>

    <SectionCard title="결제 정보">
      <SummaryRow label="상품 금액" :value="won(a.originalTotal)" />
      <SummaryRow v-if="a.productDiscount" label="상품 할인" :value="`−${won(a.productDiscount)}`" emphasis="discount" />
      <SummaryRow
        v-if="order.appliedCoupon"
        :label="`쿠폰 할인 · ${order.appliedCoupon.name}`"
        :value="`−${won(a.couponDiscount)}`"
        emphasis="discount"
      />
      <SummaryRow
        label="결제 수단"
        :value="order.chargedAmount ? `잔액 결제 (${won(order.chargedAmount)} 충전 포함)` : '잔액 결제'"
      />
      <SummaryRow label="결제 금액" :value="won(a.totalAmount)" emphasis="total" />
    </SectionCard>

    <SectionCard title="배송지">
      <span>{{ order.address.line }}</span>
      <span class="detail__muted">문 앞에 놓아 주세요</span>
    </SectionCard>

    <div v-if="cancellable" class="detail__cancel">
      <BaseButton variant="outline-danger" block @click="confirmOpen = true">주문 취소하기</BaseButton>
      <p class="detail__notice">
        배송 준비 전까지 취소할 수 있어요. 취소하면 결제 금액이<br />바로 잔액으로 돌아가고, 쿠폰도 쿠폰함으로 돌아가요.
      </p>
    </div>

    <BottomSheet v-model:open="confirmOpen" label="주문을 취소할까요?">
      <StatusHero title="주문을 취소할까요?" icon="alert" tone="sale" :size="76">
        {{ won(a.totalAmount) }}이 잔액으로 바로 환불돼요.
      </StatusHero>
      <BaseButton variant="outline-danger" block @click="cancel">주문 취소하기</BaseButton>
      <BaseButton variant="ghost" size="md" block @click="confirmOpen = false">취소하지 않을게요</BaseButton>
    </BottomSheet>
  </PageLayout>
</template>

<style scoped>
.detail__top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail__stepper {
  margin-top: 6px;
}

.detail__items {
  padding-top: var(--space-1);
  padding-bottom: var(--space-1);
}

.detail__muted {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.detail__cancel {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.detail__notice {
  font-size: var(--text-xs);
  line-height: var(--leading-normal);
  color: var(--color-text-secondary);
  text-align: center;
}
</style>
