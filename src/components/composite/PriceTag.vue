<script setup lang="ts">
/**
 * 할인율 + 판매가 + (선택) 정가 취소선. 가격이 나오는 곳은 항상 이 컴포넌트를 쓴다.
 * 숫자는 tabular-nums라 자릿수가 바뀌어도 폭이 흔들리지 않는다.
 * - layout=inline: [할인율 판매가 정가] 한 줄 (상품 카드·상세)
 * - layout=stacked: 정가 취소선 위 + 판매가 아래, 오른쪽 정렬 (장바구니·주문 항목 행)
 * original이 price와 같으면 할인이 없는 것으로 보고 취소선을 그리지 않는다.
 */
withDefaults(
  defineProps<{
    /** 판매가(원) */
    price: number
    /** 할인율(%) */
    rate?: number
    /** 정가(원). 주면 취소선으로 표시 */
    original?: number
    /** sm=13px(홈 카드), md=17px(목록), lg=26px(상세) */
    size?: 'sm' | 'md' | 'lg'
    /** 회색 처리 (매진) */
    muted?: boolean
    /** inline=한 줄, stacked=정가 위·판매가 아래 (행 오른쪽 금액) */
    layout?: 'inline' | 'stacked'
  }>(),
  { size: 'md', muted: false, layout: 'inline' },
)

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`
</script>

<template>
  <span class="price-tag tabular" :class="[`price-tag--${size}`, `price-tag--${layout}`, { 'price-tag--muted': muted }]">
    <s v-if="layout === 'stacked' && original && original !== price" class="price-tag__original">{{ won(original) }}</s>
    <strong v-if="rate !== undefined && layout === 'inline'" class="price-tag__rate">{{ rate }}%</strong>
    <strong class="price-tag__price">{{ won(price) }}</strong>
    <s v-if="layout === 'inline' && original && original !== price" class="price-tag__original">{{ won(original) }}</s>
  </span>
</template>

<style scoped>
.price-tag {
  display: inline-flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: var(--space-1-5);
}

.price-tag__rate {
  color: var(--color-text-sale);
  font-weight: var(--weight-black);
}

.price-tag__price {
  font-weight: var(--weight-black);
}

.price-tag__original {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}

.price-tag--sm { font-size: var(--text-sm); gap: var(--space-1); }
.price-tag--md { font-size: var(--text-xl); }
.price-tag--lg { font-size: var(--text-4xl); gap: var(--space-2); }
.price-tag--lg .price-tag__original { font-size: var(--text-md); }

.price-tag--stacked {
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-hairline);
}

.price-tag--muted .price-tag__rate,
.price-tag--muted .price-tag__price {
  color: var(--color-text-muted);
}
</style>
