<script setup lang="ts">
/**
 * 상품 상세의 쿠폰 받기 카드 (옵션). 이 상품에 받을 수 있는 쿠폰이 있을 때만 그린다.
 * 홈 CouponBanner와 같은 노랑(--color-promo) 티켓 모양을 작게 줄인 것.
 *
 * status로 오른쪽 버튼 자리가 바뀐다.
 * - available: "받기" 버튼 → claim 이벤트 (쿠폰 담당 API 호출은 페이지가 한다)
 * - claiming: 버튼 비활성 (요청 중)
 * - claimed: "받았어요" (주문서에서 자동으로 보임)
 * - already / soldOut: 회색 안내
 * 남은 시간은 useCountdown이 promo.endsAt과 serverTime으로 계산한다.
 */
import { computed } from 'vue'
import BaseIcon from '@/components/base/BaseIcon.vue'
import { useCountdown } from '@/composables/useCountdown'
import type { CouponClaimStatus, CouponPromo } from '@/types/domain'

const props = withDefaults(
  defineProps<{
    /** 쿠폰 내용 (금액·조건·마감) */
    promo: CouponPromo
    /** 받기 상태 */
    status?: CouponClaimStatus
    /** API의 serverTime */
    serverTime?: string
  }>(),
  { status: 'available' },
)

const emit = defineEmits<{
  /** "받기"를 눌렀을 때 */
  claim: [promoId: number]
}>()

const { hours, minutes, seconds } = useCountdown(() => props.promo.endsAt, { serverTime: props.serverTime })
const amount = computed(() => `${props.promo.amount.toLocaleString('ko-KR')}원 할인 쿠폰`)
const done = computed(() => props.status === 'claimed' || props.status === 'already' || props.status === 'soldOut')
const doneLabel: Record<string, string> = {
  claimed: '받았어요',
  already: '이미 받은 쿠폰',
  soldOut: '모두 소진',
}
</script>

<template>
  <section class="coupon-receive" :class="{ 'coupon-receive--done': done }" aria-label="이 상품에 쓸 수 있는 쿠폰">
    <div class="coupon-receive__main">
      <span class="coupon-receive__tag tabular">{{ promo.tag }} · {{ hours }}:{{ minutes }}:{{ seconds }}</span>
      <strong class="coupon-receive__amount">{{ amount }}</strong>
      <span class="coupon-receive__cond">{{ promo.condition }} · 1인 1장</span>
    </div>
    <div class="coupon-receive__cut" aria-hidden="true" />
    <div class="coupon-receive__side">
      <button
        v-if="!done"
        type="button"
        class="coupon-receive__btn"
        :disabled="status === 'claiming'"
        @click="emit('claim', promo.id)"
      >
        <BaseIcon name="plus" :size="16" :stroke-width="2.6" />받기
      </button>
      <span v-else class="coupon-receive__done" role="status">
        <BaseIcon v-if="status === 'claimed'" name="check" :size="16" :stroke-width="2.6" />{{ doneLabel[status] }}
      </span>
    </div>
  </section>
</template>

<style scoped>
.coupon-receive {
  display: flex;
  border-radius: var(--radius-lg);
  background: var(--color-promo);
  color: var(--color-promo-ink);
  overflow: hidden;
}

.coupon-receive--done {
  opacity: 0.85;
}

.coupon-receive__main {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: 14px 14px 14px var(--space-4);
}

.coupon-receive__tag,
.coupon-receive__cond {
  font-size: var(--text-xs);
  font-weight: var(--weight-heavy);
  color: var(--color-promo-ink-muted);
}

.coupon-receive__amount {
  font-size: var(--text-lg);
  font-weight: var(--weight-black);
}

.coupon-receive__cut {
  margin: var(--space-3) 0;
  border-left: 2px dashed var(--color-promo-dashed);
}

.coupon-receive__side {
  flex: 0 0 104px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 var(--space-2);
}

.coupon-receive__btn {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  min-height: var(--size-touch);
  padding: 0 14px;
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--color-promo-ink);
  color: var(--color-promo);
  font: inherit;
  font-weight: var(--weight-black);
  cursor: pointer;
}

.coupon-receive__btn:disabled {
  opacity: 0.6;
  cursor: default;
}

.coupon-receive__done {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-sm);
  font-weight: var(--weight-heavy);
  text-align: center;
}
</style>
