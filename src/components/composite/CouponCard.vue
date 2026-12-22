<script setup lang="ts">
/**
 * 쿠폰함의 쿠폰. 쿠폰 받기 화면의 CouponReceiveCard와 같은 노랑 티켓 모양이다.
 * status가 AVAILABLE이면 "쓰러 가기" 버튼, USED/EXPIRED면 기울어진 도장을 보여 주고 티켓을 흐리게 한다.
 * 데이터는 GET /api/users/me/coupons (쿠폰함 목록).
 */
import CouponTicket from '@/components/composite/CouponTicket.vue'
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import type { Coupon } from '@/types/domain'
import BaseButton from '@/components/base/BaseButton.vue'

const props = defineProps<{
  /** 쿠폰 내용 (금액·조건·사용 기한·상태) */
  coupon: Coupon
  /** "쓰러 가기" 목적지 */
  to?: RouteLocationRaw
}>()

const inactive = computed(() => props.coupon.status !== 'AVAILABLE')
const stamp = computed(() => (props.coupon.status === 'USED' ? '사용 완료' : '만료'))
const amount = computed(() => `${props.coupon.amount.toLocaleString('ko-KR')}원 할인 쿠폰`)
</script>

<template>
  <article class="coupon-card" :class="{ 'coupon-card--inactive': inactive }" :aria-label="`${coupon.title} ${amount}`">
    <CouponTicket>
      <div class="coupon-card__main">
        <span class="coupon-card__tag">{{ coupon.title }}</span>
        <strong class="coupon-card__amount tabular">{{ amount }}</strong>
        <span class="coupon-card__cond">{{ coupon.condition }}</span>
        <span class="coupon-card__expires tabular">{{ coupon.expiresLabel }}</span>
      </div>
      <template #stub>
        <span v-if="inactive" class="coupon-card__stamp">{{ stamp }}</span>
        <BaseButton v-else variant="promo" size="sm" :to="to">쓰러 가기</BaseButton>
      </template>
    </CouponTicket>
  </article>
</template>

<style scoped>
.coupon-card--inactive {
  opacity: 0.55;
  filter: grayscale(1);
}

.coupon-card__main {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-3-5) var(--space-3-5) var(--space-3-5) var(--space-4);
}

.coupon-card__tag,
.coupon-card__cond {
  font-size: var(--text-xs);
  font-weight: var(--weight-heavy);
  color: var(--color-promo-ink-muted);
}

.coupon-card__amount {
  font-size: var(--text-3xl);
  font-weight: var(--weight-black);
}

.coupon-card__expires {
  font-size: var(--text-xs);
  font-weight: var(--weight-heavy);
  color: var(--color-text-danger);
}

.coupon-card__stamp {
  padding: var(--space-1) var(--space-2);
  border: 2px solid currentcolor;
  border-radius: var(--space-2);
  font-size: var(--text-xs);
  font-weight: var(--weight-heavy);
  transform: rotate(-8deg);
}
</style>
