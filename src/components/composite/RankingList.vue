<script setup lang="ts">
/**
 * 판매량 순위 목록 (홈 "최근 3일 많이 팔린 TOP 5"). 모바일은 카드, 데스크톱은 사이드바 자리에 둔다.
 * 1~3위 숫자는 초록, 나머지는 회색. 각 행은 상품 상세로 가는 링크.
 *
 * 데이터: GET /api/rankings/best-sellers?days=3&size=5 (피드/순위 담당 = 나)
 * 서버는 결제 완료 이벤트로 Redis ZSET(rank:daily:{날짜})에 판매량을 더하고,
 * 최근 3일 키를 ZUNIONSTORE로 합쳐 상위 5개를 돌려준다. 결과는 1분 캐시라 updatedLabel로 갱신 시각을 보여 준다.
 */
import { RouterLink } from 'vue-router'
import type { RankingItem } from '@/types/domain'
import ProductThumb from './ProductThumb.vue'
import PriceTag from './PriceTag.vue'

withDefaults(
  defineProps<{
    /** 순위 목록 (rank 오름차순) */
    items: RankingItem[]
    /** 제목 */
    title?: string
    /** 오른쪽 위 갱신 시각 문구 (예: "10분 전 갱신") */
    updatedLabel?: string
    /** 판매 수량 앞 기간 문구 */
    periodLabel?: string
  }>(),
  { title: '최근 3일 많이 팔린 TOP 5', updatedLabel: '', periodLabel: '3일간' },
)
</script>

<template>
  <section class="ranking" :aria-label="title">
    <div class="ranking__head">
      <h2 class="ranking__title">{{ title }}</h2>
      <span v-if="updatedLabel" class="ranking__updated">{{ updatedLabel }}</span>
    </div>
    <ol class="ranking__list">
      <li v-for="r in items" :key="r.product.id" class="ranking__item">
        <RouterLink :to="`/products/${r.product.id}`" class="ranking__link">
          <strong class="ranking__rank tabular" :class="{ 'ranking__rank--top': r.rank <= 3 }">{{ r.rank }}</strong>
          <ProductThumb :name="r.product.name" :tone="r.product.tone" :src="r.product.imageUrl" :size="44" />
          <span class="ranking__text">
            <span class="ranking__name">{{ r.product.name }}</span>
            <span class="ranking__sold tabular">{{ periodLabel }} {{ r.soldCount.toLocaleString('ko-KR') }}개</span>
          </span>
          <PriceTag :price="r.product.salePrice" size="sm" />
        </RouterLink>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.ranking {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: 14px var(--space-4);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
}

.ranking__head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: var(--space-1);
}

.ranking__title {
  font-size: var(--text-xl);
  font-weight: var(--weight-black);
}

.ranking__updated {
  font-size: var(--text-caption);
  color: var(--color-text-muted);
}

.ranking__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.ranking__item + .ranking__item,
.ranking__item:first-child {
  border-top: 1px solid var(--color-border);
}

.ranking__link {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: var(--size-touch);
  padding: 10px 0;
  color: inherit;
  text-decoration: none;
}

.ranking__rank {
  width: 22px;
  text-align: center;
  font-size: var(--text-2xl);
  font-weight: var(--weight-black);
  color: var(--color-text-muted);
}

.ranking__rank--top {
  color: var(--color-text-brand);
}

.ranking__text {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ranking__name {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-weight: var(--weight-bold);
}

.ranking__sold {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
</style>
