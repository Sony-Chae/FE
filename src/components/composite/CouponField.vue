<script setup lang="ts">
/**
 * 주문서의 쿠폰 영역. 주문서에 **항상** 보이고, 데이터에 따라 세 가지 상태가 된다.
 * - applied: 연두 배경 "쿠폰 · 사용 가능 N장 / 첫 주문 감사 3,000원 적용됨" + 변경
 * - available: 흰 배경 "쿠폰 · 사용 가능 N장 / 선택 안 함" + 선택하기
 * - none: 흰 배경 "쿠폰 / 사용 가능한 쿠폰이 없어요" (버튼 없음)
 *
 * 변경·선택하기를 누르면 `open`을 보낸다 → 화면이 쿠폰 시트(BottomSheet + CouponOption)를 연다.
 * 쿠폰 받기는 주문서에서 하지 않는다 (쿠폰함·홈 배너에서). 할인 금액 계산은 서버가 한다.
 * embedded: "쿠폰" 제목이 있는 섹션(SectionCard title="쿠폰") 안에 넣을 때. 라벨에서 "쿠폰"을 빼고,
 * 적용 전에는 바깥 여백·바탕 없이 줄만 그린다 (적용됨의 연두 점선 상자는 그대로).
 */
import { computed } from 'vue'
import type { AppliedCoupon } from '@/types/domain'

const props = defineProps<{
  /** 적용된 쿠폰 (주문 응답 appliedCoupon). 없으면 null */
  applied: AppliedCoupon | null
  /** 이 주문에 쓸 수 있는 쿠폰 수 */
  availableCount: number
  /** "쿠폰" 제목이 있는 섹션 안에 넣음 (라벨의 "쿠폰"·바깥 여백을 뺀다) */
  embedded?: boolean
}>()

defineEmits<{
  /** 변경/선택하기 눌림 → 쿠폰 시트 열기 */
  open: []
}>()

const state = computed(() => (props.applied ? 'applied' : props.availableCount > 0 ? 'available' : 'none'))
const won = (n: number) => `${n.toLocaleString('ko-KR')}원`
</script>

<template>
  <section class="coupon-field" :class="[`coupon-field--${state}`, { 'coupon-field--embedded': embedded }]" aria-label="쿠폰">
    <div class="coupon-field__text">
      <span v-if="embedded" v-show="availableCount > 0" class="coupon-field__label">사용 가능 {{ availableCount }}장</span>
      <span v-else class="coupon-field__label">쿠폰<template v-if="availableCount > 0"> · 사용 가능 {{ availableCount }}장</template></span>
      <span v-if="state === 'applied'" class="coupon-field__value coupon-field__value--applied">
        {{ applied!.name }} {{ won(applied!.discountAmount) }} 적용됨
      </span>
      <span v-else-if="state === 'available'" class="coupon-field__value">선택 안 함</span>
      <span v-else class="coupon-field__value coupon-field__value--muted">사용 가능한 쿠폰이 없어요</span>
    </div>
    <button v-if="state !== 'none'" type="button" class="coupon-field__btn" @click="$emit('open')">
      {{ state === 'applied' ? '변경' : '선택하기' }}
    </button>
  </section>
</template>

<style scoped>
.coupon-field {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-3);
  min-height: 68px;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
}

.coupon-field--embedded:not(.coupon-field--applied) {
  min-height: var(--size-touch);
  padding: 0;
  background: transparent;
}

.coupon-field--applied {
  background: var(--color-bg-brand-soft);
  outline: 2px dashed var(--color-border-brand-dashed);
  outline-offset: -2px;
}

.coupon-field__text {
  display: flex;
  flex-direction: column;
  gap: var(--space-half);
}

.coupon-field__label {
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
  color: var(--color-text-muted);
}

.coupon-field--applied .coupon-field__label {
  color: var(--color-text-brand-strong);
}

.coupon-field__value {
  font-weight: var(--weight-bold);
}

.coupon-field__value--applied {
  font-weight: var(--weight-black);
  color: var(--color-text-brand);
}

.coupon-field__value--muted {
  color: var(--color-text-muted);
}

.coupon-field__btn {
  min-height: var(--size-touch);
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-brand);
  font-size: var(--text-sm);
  font-weight: var(--weight-heavy);
  cursor: pointer;
}
</style>
