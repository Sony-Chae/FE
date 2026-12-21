<script setup lang="ts">
/**
 * 홈 쿠폰 홍보 배너 (시안 A · 노랑 티켓). 기간 한정 쿠폰을 홍보한다.
 * 왼쪽: 검정 태그 + 큰 제목 + 남은 시간(시:분:초 칩) / 점선 절취선 / 오른쪽: 금액 + 조건 + "쿠폰 받기".
 * 타임세일 배너(SaleBanner, 검정·빨강)와 구분되도록 노랑(--color-promo) 계열만 쓴다.
 *
 * 여러 장을 넘기려면 BaseCarousel 안에 넣는다.
 * 남은 시간은 useCountdown이 계산한다 (serverTime을 주면 기기 시계 오차 보정).
 * 내용은 쿠폰 API의 오늘의 쿠폰(GET /api/coupons/today)에서 온다. endsAt이 없으면 남은 시간을 숨기고, remaining이 있으면 남은 수량을 보여 준다.
 */
import CouponTicket from '@/components/composite/CouponTicket.vue'
import { watch } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { useCountdown } from '@/composables/useCountdown'
import type { CouponPromo } from '@/types/domain'

const props = defineProps<{
  /** 배너 내용 */
  promo: CouponPromo
  /** 누르면 이동 (쿠폰함 또는 쿠폰 받기 화면) */
  to: RouteLocationRaw
  /** API의 serverTime */
  serverTime?: string
}>()

const emit = defineEmits<{
  /** 남은 시간이 0이 됐을 때. 화면에서 쿠폰을 다시 불러온다 */
  timeout: []
}>()

const { hours, minutes, seconds, isDone } = useCountdown(() => props.promo.endsAt ?? 0, { serverTime: props.serverTime })
watch(isDone, (done) => done && emit('timeout'))
const won = (n: number) => n.toLocaleString('ko-KR')
</script>

<template>
  <RouterLink :to="to" class="coupon-banner">
    <CouponTicket banner>
      <div class="coupon-banner__main">
        <span class="coupon-banner__tag">{{ promo.tag }}</span>
        <span class="coupon-banner__title">{{ promo.title }}</span>
        <span v-if="promo.endsAt" class="coupon-banner__timer tabular" :aria-label="`${hours}시간 ${minutes}분 ${seconds}초 남음`">
          <span class="coupon-banner__chip">{{ hours }}</span>:<span class="coupon-banner__chip">{{ minutes }}</span>:<span class="coupon-banner__chip">{{ seconds }}</span>
          <span class="coupon-banner__left">남음</span>
        </span>
      </div>
      <template #stub>
        <strong class="coupon-banner__amount tabular">{{ won(promo.amount) }}<small>원</small></strong>
        <span class="coupon-banner__cond">{{ promo.condition }}</span>
        <span v-if="promo.remaining !== undefined" class="coupon-banner__cond tabular">{{ won(promo.remaining) }}장 남음</span>
        <span class="coupon-banner__cta">쿠폰 받기</span>
      </template>
    </CouponTicket>
  </RouterLink>
</template>

<style scoped>
.coupon-banner {
  display: flex;
  text-decoration: none;
}

.coupon-banner:active {
  filter: brightness(0.97);
}

.coupon-banner__main {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-4-5) var(--space-4) var(--space-4) var(--space-4-5);
}

.coupon-banner__tag {
  align-self: flex-start;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-xs);
  background: var(--color-promo-ink);
  color: var(--color-promo);
  font-size: var(--text-xs);
  font-weight: var(--weight-black);
}

.coupon-banner__title {
  white-space: pre-line;
  font-size: var(--text-heading);
  font-weight: var(--weight-black);
  line-height: var(--leading-snug);
}

.coupon-banner__timer {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-weight: var(--weight-black);
}

.coupon-banner__chip {
  padding: var(--space-half) var(--space-1-5);
  border-radius: var(--radius-xs);
  background: var(--color-promo-ink);
  color: var(--color-text-on-inverse);
}

.coupon-banner__left {
  margin-left: var(--space-1);
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
}

.coupon-banner__amount {
  font-size: var(--text-4xl);
  font-weight: var(--weight-black);
  line-height: 1;
}

.coupon-banner__amount small {
  font-size: var(--text-md);
}

.coupon-banner__cond {
  font-size: var(--text-caption);
  font-weight: var(--weight-bold);
  color: var(--color-promo-ink-muted);
}

.coupon-banner__cta {
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  background: var(--color-promo-ink);
  color: var(--color-text-on-inverse);
  font-size: var(--text-sm);
  font-weight: var(--weight-heavy);
}

</style>
