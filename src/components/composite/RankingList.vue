<script setup lang="ts">
/**
 * 판매량 순위 목록 (홈 "최근 3일 많이 팔린 TOP 10"). 모바일은 카드, 데스크톱은 사이드바 자리에 둔다.
 * 1~3위 숫자는 초록, 나머지는 회색. 상품명 아래에 판매 수량, 오른쪽에 판매가를 보여 준다. 각 행은 상품 상세로 가는 링크.
 * initialCount보다 많으면 나머지는 접어 두고 "더 보기"로 펼친다.
 *
 * 데이터: (상품) GET /api/products/best-sellers — 결제 완료 주문을 서버가 1분마다 다시 집계한다
 */
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import type { RankingItem } from '@/types/domain'
import SectionHeading from '@/components/base/SectionHeading.vue'
import ProductThumb from './ProductThumb.vue'
import PriceTag from './PriceTag.vue'

const props = withDefaults(
  defineProps<{
    /** 순위 목록 (rank 오름차순) */
    items: RankingItem[]
    /** 제목 */
    title?: string
    /** 제목 위 작은 초록 라벨 */
    eyebrow?: string
    /** 처음에 보여 줄 개수. 나머지는 "더 보기"로 펼친다 */
    initialCount?: number
  }>(),
  { title: '많이 팔린 TOP 10', eyebrow: '최근 3일 BEST', initialCount: 5 },
)

const expanded = ref(false)
const visible = computed(() => (expanded.value ? props.items : props.items.slice(0, props.initialCount)))
</script>

<template>
  <section class="ranking" :aria-label="title">
    <SectionHeading :title="title" :eyebrow="eyebrow" class="ranking__title" />
    <ol class="ranking__list">
      <li v-for="r in visible" :key="r.product.id" class="ranking__item">
        <RouterLink :to="`/products/${r.product.id}`" class="ranking__link">
          <strong class="ranking__rank tabular" :class="{ 'ranking__rank--top': r.rank <= 3 }">{{ r.rank }}</strong>
          <ProductThumb :name="r.product.name" :tone="r.product.tone" :src="r.product.imageUrl" :size="44" />
          <span class="ranking__text">
            <span class="ranking__name">{{ r.product.name }}</span>
            <span class="ranking__sold tabular">{{ r.soldCount.toLocaleString('ko-KR') }}개 팔림</span>
          </span>
          <PriceTag :price="r.product.salePrice" size="sm" />
        </RouterLink>
      </li>
    </ol>
    <button v-if="items.length > initialCount" type="button" class="ranking__more" :aria-expanded="expanded" @click="expanded = !expanded">
      {{ expanded ? '접기' : `${items.length}위까지 더 보기` }}
    </button>
  </section>
</template>

<style scoped>
.ranking {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-3-5) var(--section-inset-x, var(--space-4));
  border-radius: var(--radius-lg);
  background: var(--color-bg-section);
}

.ranking__title {
  margin-bottom: var(--space-2);
}

.ranking__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.ranking__more {
  min-height: var(--size-touch);
  border: 0;
  border-top: 1px solid var(--color-border);
  background: transparent;
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  cursor: pointer;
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
  padding: var(--space-2-5) 0;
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
  gap: var(--space-half);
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
