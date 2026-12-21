<script setup lang="ts">
/**
 * 상품 시트의 "대신 담을 수 있는 상품" 한 줄 (라디오). [썸네일] 이름 + "지금 담긴 상품" / 용량 · 가격 / 무엇을 대신하는지.
 * 데이터: 재료 상품은 GET /api/ai-cart/menu-ingredients/{id}/candidates, 완제품·묶음은 GET /api/ai-cart/substitutes
 * (화면이 DraftAlternative 로 바꿔서 넘긴다). 고르면 PATCH 의 PIN(slotId, productId) 으로 고정한다.
 * 완제품 살펴보기 시트도 같은 카드다 (완제품 목록 → DraftAlternative, 이미 담긴 완제품은 disabled).
 * 오른쪽 끝 › 는 상품 상세(/products/:id)로 간다 — 카드를 누르면 고르고, › 만 상세로 간다.
 */
import type { DraftAlternative } from '@/types/domain'
import OptionCard from '@/components/base/OptionCard.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseIcon from '@/components/base/BaseIcon.vue'
import BaseBadge from '@/components/base/BaseBadge.vue'
import ProductThumb from './ProductThumb.vue'
import PriceTag from './PriceTag.vue'

defineProps<{
  alternative: DraftAlternative
  /** 라디오 그룹 이름 */
  name: string
  /** 이 상품이 대신하는 재료 이름 (alternative.slotIds → 재료 이름) */
  covers: string[]
  /** 고를 수 없음 (이미 담긴 완제품) */
  disabled?: boolean
}>()

/** 고른 상품 id */
const model = defineModel<number | null>()
</script>

<template>
  <OptionCard v-model="model" :value="alternative.productId" :name="name" :disabled="disabled">
    <template #media>
      <ProductThumb :name="alternative.name" :src="alternative.imageUrl ?? undefined" :size="56" />
    </template>
    <span class="draft-alt__title">
      <strong>{{ alternative.name }}</strong>
      <BaseBadge v-if="alternative.current" tone="brand">지금 담긴 상품</BaseBadge>
    </span>
    <span class="draft-alt__line">
      <span v-if="alternative.capacity">{{ alternative.capacity }} ·</span>
      <span v-if="alternative.kcalPer100 != null">100g당 {{ alternative.kcalPer100 }}kcal ·</span>
      <PriceTag :price="alternative.salePrice" :rate="alternative.discountRate ?? undefined" size="sm" />
    </span>
    <span class="draft-alt__note">
      {{ covers.join('·') }}{{ alternative.kind === 'SINGLE' ? ' 후보' : '를 대신해요' }}{{ alternative.kind === 'READY_MEAL' ? ' · 완제품' : '' }}
    </span>
    <template #action>
      <BaseButton variant="muted" size="md" :to="`/products/${alternative.productId}`" :aria-label="`${alternative.name} 상품 상세`">
        <BaseIcon name="back" :size="18" class="draft-alt__detail" />
      </BaseButton>
    </template>
  </OptionCard>
</template>

<style scoped>
.draft-alt__title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1-5);
  font-size: var(--text-lg);
}

.draft-alt__line {
  display: flex;
  align-items: baseline;
  gap: var(--space-1);
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.draft-alt__detail {
  transform: scaleX(-1);
}

.draft-alt__note {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
</style>
