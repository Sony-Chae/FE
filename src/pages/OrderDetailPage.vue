<script setup lang="ts">
/**
 * 09 주문 상세 · 취소
 *
 * **취소는 수단에 따라 결과가 다르다.**
 * - 잔액 결제: 바로 잔액으로 돌아온다 (`balanceAfter` 가 온다)
 * - 토스 결제: 카드사·결제수단이 환급 시점을 정한다 (`balanceAfter` 가 없다)
 * 그래서 취소 전에는 단정하지 않고, 응답을 받고 나서 실제 결과를 보여 준다.
 *
 * 503 은 실패가 아니다 — 서버도 아직 모르는 상태이고 대사가 끝낸다. "확인 중" 으로 알린다.
 *
 * API: GET /api/orders/{id} · POST /api/orders/{id}/cancel
 */
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useRoute } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseBadge from '@/components/base/BaseBadge.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import OrderItemRow from '@/components/composite/OrderItemRow.vue'
import BottomSheet from '@/components/composite/BottomSheet.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import { cancelOrder, fetchOrder } from '@/api/orders'
import { isPendingResult, toApiError } from '@/api/http'
import type { OrderItem, OrderResponse } from '@/types/domain'
import { kstDateTime, won } from '@/utils/format'
import { useNotificationStore } from '@/stores/notifications'

const router = useRouter()
const route = useRoute()
const notifications = useNotificationStore()
const orderId = Number(route.params.id)

const order = ref<OrderResponse | null>(null)
const loadError = ref('')
const load = async () => {
  try {
    order.value = await fetchOrder(orderId)
  } catch (e) {
    loadError.value = toApiError(e).message
  }
}
load()

const items = computed<OrderItem[]>(() =>
  (order.value?.items ?? []).map((i) => ({
    productId: i.productId,
    name: i.productName,
    tone: 'neutral',
    quantity: i.quantity,
    originalPrice: i.originalPrice,
    salePrice: i.unitPrice,
    lineAmount: i.lineAmount,
  })),
)

/** 결제 전(PENDING)과 결제 후(PAID) 둘 다 취소할 수 있다. 되돌릴 대상이 다를 뿐이다 */
const cancellable = computed(() => order.value?.status === 'PENDING' || order.value?.status === 'PAID')
const paid = computed(() => order.value?.status === 'PAID')

/** 수단을 알면 정확히 말하고, 모르면(결제 전) 뭉뚱그리지 않고 말하지 않는다 */
const refundNotice = computed(() =>
  order.value?.paidMethod === 'WALLET'
    ? '바로 잔액으로 돌아와요.'
    : order.value?.paidMethod === 'TOSS'
      ? '결제한 카드·수단으로 환급돼요. 카드사에 따라 며칠 걸려요.'
      : '',
)

const confirmOpen = ref(false)
const canceling = ref(false)
const result = ref('')
const resultTone = ref<'ok' | 'pending' | 'error'>('ok')

const cancel = async () => {
  canceling.value = true
  try {
    const r = await cancelOrder(orderId)
    confirmOpen.value = false
    // 수단은 응답이 알려 준다 — 잔액 결제만 balanceAfter 가 온다
    result.value = !r.refunded
      ? '주문을 취소했어요.'
      : r.balanceAfter !== null
        ? `${won(r.refundedAmount ?? 0)}이 잔액으로 돌아왔어요. 현재 잔액 ${won(r.balanceAfter)}`
        : `취소를 접수했어요. ${won(r.refundedAmount ?? 0)}은 결제하신 수단으로 환급돼요 (카드사에 따라 며칠 걸려요).`
    resultTone.value = 'ok'
    await load()
  } catch (e) {
    confirmOpen.value = false
    if (isPendingResult(e)) {
      // CANCELING 으로 남았다. 서버 대사가 확정한다 — 다시 누르게 하지 않는다
      result.value = '취소를 처리하고 있어요. 잠시 후 주문 상태를 다시 확인해 주세요.'
      resultTone.value = 'pending'
    } else {
      result.value = toApiError(e).message
      resultTone.value = 'error'
    }
    await load()
  } finally {
    canceling.value = false
  }
}
</script>

<template>
  <PageLayout>
    <template #header><AppHeader title="주문 상세" back-to="/orders" show-notice :notice-count="notifications.unread" @notice-click="router.push('/notifications')" /></template>

    <NoticeBanner v-if="loadError" dot>{{ loadError }}</NoticeBanner>
    <NoticeBanner v-if="result" :tone="resultTone === 'ok' ? 'brand' : 'warning'" :dot="resultTone !== 'ok'">{{ result }}</NoticeBanner>

    <template v-if="order">
    <SectionCard>
      <div class="detail__top">
        <span class="detail__muted">{{ kstDateTime(order!.createdAt) }} · 주문번호 {{ order!.orderId }}</span>
        <BaseBadge :tone="paid ? 'brand-soft' : 'neutral'" shape="pill">
          {{ paid ? '결제 완료' : order!.status === 'CANCELED' ? '주문 취소' : order!.payable ? '결제 대기' : '주문서 만료' }}
        </BaseBadge>
      </div>
      
    </SectionCard>

    <SectionCard class="detail__items">
      <OrderItemRow v-for="i in items" :key="i.productId" :item="i" />
    </SectionCard>

    <SectionCard title="결제 정보">
      <SummaryRow label="상품 금액" :value="won(order!.listAmount)" />
      <SummaryRow v-if="order!.productDiscountAmount" label="상품 할인" :value="`−${won(order!.productDiscountAmount)}`" emphasis="discount" />
      <SummaryRow v-if="order!.discountAmount" label="쿠폰 할인" :value="`−${won(order!.discountAmount)}`" emphasis="discount" />
      <SummaryRow label="배송비" :value="won(order!.shippingAmount)" />

      <SummaryRow v-if="order!.paidMethod" label="결제 수단" :value="order!.paidMethod === 'WALLET' ? '잔액 결제' : '토스 바로 결제'" />
      <SummaryRow label="결제 금액" :value="won(order!.totalAmount)" emphasis="total" />
    </SectionCard>

    <!-- 배송지는 아직 서버에 없다 -->
    <SectionCard title="배송지">
      <span>서울 마포구 서교동</span>
      <span class="detail__muted">문 앞에 놓아 주세요</span>
    </SectionCard>

    <div v-if="cancellable" class="detail__cancel">
      <BaseButton variant="outline-danger" block @click="confirmOpen = true">주문 취소하기</BaseButton>
      <p class="detail__notice">
        취소하면 재고와 쿠폰이 돌아가요.<br />{{ refundNotice }}
      </p>
    </div>

    </template>

    <BottomSheet v-model:open="confirmOpen" label="주문을 취소할까요?">
      <StatusHero title="주문을 취소할까요?" icon="alert" tone="sale" :size="76">
        {{ paid ? `${won(order!.totalAmount)}을 환불해요. ${refundNotice}` : '아직 결제 전이라 환불할 금액은 없어요.' }}
      </StatusHero>
      <BaseButton variant="outline-danger" block :disabled="canceling" @click="cancel">주문 취소하기</BaseButton>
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
