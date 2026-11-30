<script setup lang="ts">
/**
 * 상품 상세의 "쿠폰 받기" 띠 (연두 배경 + 펀칭 구멍).
 * 버튼을 누르면 `claim`을 보낸다 → 화면에서 POST /time-sales/{id}/coupon-requests 호출 후
 * 결과를 BottomSheet + CouponResultCard로 보여 준다.
 */
import BaseButton from '@/components/base/BaseButton.vue'

withDefaults(
  defineProps<{
    /** 할인 금액(원) */
    amount: number
    /** 남은 수량 */
    remaining?: number
    /** 요청 중이면 버튼 비활성 */
    loading?: boolean
    /** 이미 받았거나 매진이면 비활성 */
    disabled?: boolean
  }>(),
  { loading: false, disabled: false },
)

defineEmits<{
  /** 쿠폰 받기 버튼 눌림 */
  claim: []
}>()
</script>

<template>
  <section class="coupon-offer" aria-label="타임세일 쿠폰">
    <div class="coupon-offer__body">
      <span class="coupon-offer__meta">
        타임세일 전용<template v-if="remaining !== undefined"> · 남은 {{ remaining }}장</template>
      </span>
      <span class="coupon-offer__amount tabular">{{ amount.toLocaleString('ko-KR') }}원 할인</span>
    </div>
    <div class="coupon-offer__divider" aria-hidden="true" />
    <div class="coupon-offer__side">
      <BaseButton size="md" :disabled="disabled || loading" @click="$emit('claim')">
        {{ loading ? '받는 중…' : '쿠폰 받기' }}
      </BaseButton>
    </div>
    <span class="coupon-offer__punch coupon-offer__punch--top" aria-hidden="true" />
    <span class="coupon-offer__punch coupon-offer__punch--bottom" aria-hidden="true" />
  </section>
</template>

<style scoped>
.coupon-offer {
  position: relative;
  display: flex;
  align-items: stretch;
  overflow: hidden;
  border-radius: var(--radius-lg);
  background: var(--color-bg-brand-soft);
}

.coupon-offer__body {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px var(--space-4);
}

.coupon-offer__meta {
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
  color: var(--color-text-brand-strong);
}

.coupon-offer__amount {
  font-size: 24px;
  font-weight: var(--weight-black);
  color: var(--color-text-brand);
}

.coupon-offer__divider {
  margin: 10px 0;
  border-left: 2px dashed var(--color-border-brand-dashed);
}

.coupon-offer__side {
  flex: 0 0 112px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 티켓 펀칭: 페이지 배경색 원을 위아래에 걸쳐 놓아 구멍처럼 보이게 함 */
.coupon-offer__punch {
  position: absolute;
  left: calc(100% - 120px);
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--color-bg-app);
}

.coupon-offer__punch--top { top: -8px; }
.coupon-offer__punch--bottom { bottom: -8px; }
</style>
