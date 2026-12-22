<script setup lang="ts">
/**
 * 홈 쿠폰 이벤트 배너. 크림 아이보리 단색 바탕(무늬 없음)에 왼쪽에 입체 티켓 그래픽, 가운데에 적용 대상·할인 금액·조건, 오른쪽 끝에 선착순 정원 도장과 남은 수량을 둔다.
 * 종이 쿠폰 모양이다: 내용과 받기 버튼 사이에 절취선(점선)이 있고 양 끝이 반원으로 파여 있다. 남은 시간은 버튼 안에서 센다.
 * 입체 티켓은 장식이며, 흰 유리 질감의 쿠폰 받기 버튼이 기존 쿠폰 화면으로 연결된다.
 * 남은 시간은 useCountdown, 내용은 GET /api/coupons/today에서 온다. 시간·수량이 없는 경우 해당 표시를 숨긴다.
 */
import CouponTicket from '@/components/composite/CouponTicket.vue'
import BaseIcon from '@/components/base/BaseIcon.vue'
// 입체 티켓 그림 (주황 티켓: 크림 바탕·주황 도장에 맞춤)
import couponArt from '@/assets/coupon-event-3d-orange.png'
import { computed, watch } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import BaseButton from '@/components/base/BaseButton.vue'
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
/** 도장에 찍는 선착순 정원. 정원을 모르는 쿠폰은 남은 수량으로 대신한다 */
const capacity = computed(() => props.promo.total ?? props.promo.remaining)
/** API 제목의 중복 할인 금액만 빼고 카테고리·대상 문구는 보존한다. */
const scope = computed(() => props.promo.title.split('\n').filter(line => line.trim() !== `${won(props.promo.amount)}원 할인`).join(' · '))
</script>

<template>
  <section class="coupon-banner" :aria-label="`${promo.tag} 쿠폰`">
    <CouponTicket minimal>
      <div class="coupon-banner__body">
        <div class="coupon-banner__header">
          <span class="coupon-banner__eyebrow">오늘의 장보기 혜택</span>
          <span class="coupon-banner__tag">{{ promo.tag }}</span>
        </div>
        <!-- 왼쪽 그림 · 가운데 할인 내용 · 오른쪽 끝 선착순. 수량이 없으면 오른쪽 칸은 그리지 않는다 -->
        <div class="coupon-banner__hero">
          <img class="coupon-banner__art" :src="couponArt" alt="" aria-hidden="true" />
          <div class="coupon-banner__content">
            <span v-if="scope" class="coupon-banner__scope">{{ scope }}</span>
            <strong class="coupon-banner__amount tabular">{{ won(promo.amount) }}<small>원 할인</small></strong>
            <span class="coupon-banner__condition">{{ promo.condition }}</span>
          </div>
          <div v-if="capacity !== undefined" class="coupon-banner__status">
            <!-- 쿠폰에 찍힌 도장처럼: 점선 테두리 + 살짝 기울임. 도장은 정원(고정), 그 아래는 줄어드는 남은 수량 -->
            <span class="coupon-banner__stamp tabular"><small>선착순</small>{{ won(capacity) }}명</span>
            <span v-if="promo.total !== undefined && promo.remaining !== undefined" class="coupon-banner__left tabular">
              남은 수량 <strong>{{ won(promo.remaining) }}개</strong>
            </span>
          </div>
        </div>
        <!-- 절취선: 위는 쿠폰 내용, 아래는 떼어 쓰는 쪽(받기). 양 끝의 홈은 body 의 mask 가 판다 -->
        <div class="coupon-banner__cut" aria-hidden="true" />
        <BaseButton variant="primary" size="sm" block :to="to" class="coupon-banner__cta">
          <span class="coupon-banner__cta-label">쿠폰 받기</span>
          <!-- 남은 시간은 버튼 안에서 센다 (마감이 없는 쿠폰은 글자만) -->
          <span v-if="promo.endsAt" class="coupon-banner__timer tabular" :aria-label="`${hours}시간 ${minutes}분 ${seconds}초 남음`">
            <BaseIcon name="clock" :size="16" />
            {{ hours }}:{{ minutes }}:{{ seconds }} 남음
          </span>
        </BaseButton>
      </div>
    </CouponTicket>
  </section>
</template>

<style scoped>
.coupon-banner {
  display: flex;
  color: inherit;
}

/* 티켓 바탕을 비워야 body 의 홈(mask)으로 뒤 화면이 비친다 */
.coupon-banner :deep(.ticket--minimal) {
  background: none;
}

.coupon-banner__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  width: 100%;
  padding: var(--space-4) var(--space-5);
  background: var(--color-bg-coupon-solid);

  /* 쿠폰 모양: 절취선 높이의 양 끝을 반원으로 파낸다. --stub 은 아래 여백 + 버튼 + 절취선과 버튼 사이 */
  --hole: var(--space-2-5);
  --stub: calc(var(--space-4) + var(--size-touch) + var(--space-3));

  mask-image: radial-gradient(circle at 0 calc(100% - var(--stub)), transparent var(--hole), var(--color-bg-surface) calc(var(--hole) + 0.5px)),
    radial-gradient(circle at 100% calc(100% - var(--stub)), transparent var(--hole), var(--color-bg-surface) calc(var(--hole) + 0.5px));
  mask-composite: intersect;
}

/* 홈과 홈을 잇는 점선. 위 간격(gap)에 더해 버튼까지 --space-3 이 되게 맞춘다 */
.coupon-banner__cut {
  margin: 0 calc(-1 * var(--space-2)) var(--space-1);
  border-top: 2px dashed var(--color-coupon-cut);
}

.coupon-banner__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.coupon-banner__eyebrow {
  color: var(--color-text-brand-strong);
  font-size: var(--text-xs);
  font-weight: var(--weight-heavy);
  letter-spacing: 0.03em;
}

.coupon-banner__tag {
  max-width: 100%;
  padding: var(--space-1) var(--space-2-5);
  border-radius: var(--radius-full);
  color: var(--color-text-on-brand);
  background: var(--color-text-forest);
  font-size: var(--text-caption);
  font-weight: var(--weight-bold);
  overflow-wrap: anywhere;
}

/* 그림 | 할인 내용(남는 폭) | 선착순 */
.coupon-banner__hero {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.coupon-banner__status,
.coupon-banner__content {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.coupon-banner__status {
  flex: none;
  align-items: center;
  gap: var(--space-2);
  text-align: center;
}

.coupon-banner__left {
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  color: var(--color-text-secondary);
  white-space: nowrap;
}

.coupon-banner__left strong {
  color: var(--color-promo-accent);
  font-weight: var(--weight-heavy);
}

.coupon-banner__content {
  flex: 1 1 0;
  align-items: flex-start;
  gap: var(--space-1);
}

/* 쿠폰이 봉투에서 막 나온 느낌으로 살짝 기울인다 */
.coupon-banner__art {
  flex: none;
  width: clamp(80px, 23vw, 120px);
  height: auto;
  margin: calc(-1 * var(--space-2)) 0 calc(-1 * var(--space-2)) calc(-1 * var(--space-2));
  aspect-ratio: 1;
  object-fit: contain;
  transform: rotate(-6deg);
}

/* 버튼 안 타이머: 라벨과 세로줄로 나누고 한 톤 옅게 써서 "쿠폰 받기"가 먼저 읽히게 한다 */
.coupon-banner__timer {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding-left: var(--space-3);
  border-left: 1px solid var(--color-coupon-cut);
  color: var(--color-text-brand-strong);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  white-space: nowrap;
}

.coupon-banner__stamp {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  color: var(--color-text-on-brand);
  background: var(--color-promo-accent);

  /* 채운 도장 안쪽에 점선을 한 줄 둘러 쿠폰 딱지 느낌을 남긴다 */
  outline: 1.5px dashed var(--color-text-on-brand);
  outline-offset: calc(-1 * var(--space-1));
  font-size: var(--text-xl);
  font-weight: var(--weight-black);
  line-height: var(--leading-tight);
  white-space: nowrap;
  transform: rotate(-8deg);
}

.coupon-banner__stamp small {
  font-size: var(--text-caption);
  font-weight: var(--weight-heavy);
  letter-spacing: 0.08em;
}

.coupon-banner__scope {
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  color: var(--color-text-brand-strong);
  word-break: keep-all;
  overflow-wrap: anywhere;
}

/* 칸이 좁아 금액과 "원 할인"이 한 줄에 안 들어가면 "원 할인"만 다음 줄로 내린다 */
.coupon-banner__amount {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  font-size: clamp(var(--text-3xl), 6.6vw, var(--text-display-sm));
  font-weight: var(--weight-black);
  letter-spacing: -0.055em;
  line-height: var(--leading-tight);
  color: var(--color-text-forest);
}

.coupon-banner__amount small {
  margin-left: var(--space-half);
  font-size: var(--text-md);
  letter-spacing: -0.03em;
  white-space: nowrap;
}

.coupon-banner__condition {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  word-break: keep-all;
  overflow-wrap: anywhere;
}

/* 쿠폰에 맞춘 버튼: 흰 유리 질감의 알약 모양 (반투명 흰 바탕·위쪽 광택·밝은 테두리·옅은 그림자), 글자는 금액과 같은 짙은 초록 */
.coupon-banner__body .coupon-banner__cta,
.coupon-banner__body .coupon-banner__cta:active {
  gap: var(--space-3);
  height: var(--size-touch);
  border: 1px solid var(--color-border-glass);
  border-radius: var(--radius-full);
  color: var(--color-text-forest);
  background: var(--gradient-glass);
  box-shadow: var(--shadow-glass);
  font-size: var(--text-lg);
  backdrop-filter: blur(10px) saturate(1.4);
}
</style>
