<script setup lang="ts">
/**
 * 쿠폰 받기 카드. 쿠폰 받기 화면의 목록과, 상품 상세(이 상품에 받을 수 있는 쿠폰이 있을 때만)에 쓴다.
 * 홈 CouponBanner와 같은 노랑(--color-promo) 티켓 모양을 작게 줄인 것.
 *
 * status로 오른쪽 버튼 자리가 바뀐다.
 * - available: "받기" 버튼 → claim 이벤트 (쿠폰 API 호출은 페이지가 한다)
 * - claiming: 버튼 비활성 (요청 중)
 * - claimed: "받았어요" (주문서에서 자동으로 보임)
 * - already / soldOut / closed: 회색 안내
 * - upcoming: "오픈 예정" (남은 시간은 오픈까지)
 * 남은 시간은 useCountdown이 promo.endsAt과 serverTime으로 계산한다. 0이 되면 timeout을 보낸다.
 */
import { computed, watch } from 'vue'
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
  /** 남은 시간이 0이 됐을 때 (오픈 또는 마감). 화면에서 쿠폰을 다시 불러온다 */
  timeout: []
}>()

const { hours, minutes, seconds, isDone } = useCountdown(() => props.promo.endsAt ?? 0, { serverTime: props.serverTime })
const amount = computed(() => `${props.promo.amount.toLocaleString('ko-KR')}원 할인 쿠폰`)
watch(isDone, (v) => v && emit('timeout'))
const done = computed(() => props.status in doneLabel)
/** 이미 끝난 쿠폰에는 남은 시간을 보여 주지 않는다 */
const timer = computed(() => {
  if (!props.promo.endsAt || (done.value && props.status !== 'upcoming')) return ''
  return ` · ${hours.value}:${minutes.value}:${seconds.value} ${props.status === 'upcoming' ? '후 오픈' : '남음'}`
})
const doneLabel: Partial<Record<CouponClaimStatus, string>> = {
  claimed: '받았어요',
  already: '이미 받은 쿠폰',
  soldOut: '모두 소진',
  upcoming: '오픈 예정',
  closed: '발급 마감',
}
</script>

<template>
  <section class="coupon-receive" :class="{ 'coupon-receive--done': done }" :aria-label="`${promo.condition} ${amount}`">
    <div class="coupon-receive__main">
      <span class="coupon-receive__tag tabular">{{ promo.tag }}{{ timer }}</span>
      <strong class="coupon-receive__amount">{{ amount }}</strong>
      <span class="coupon-receive__cond">{{ promo.condition }} · 1인 1장</span>
      <span v-if="promo.remaining !== undefined && (!done || status === 'upcoming')" class="coupon-receive__cond tabular">
        선착순 {{ promo.remaining.toLocaleString('ko-KR') }}장 남음
      </span>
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
