<script setup lang="ts">
/**
 * AI 장보기 장바구니 시트의 본문 — 장바구니가 그려지는 유일한 곳 (2026-12-20 B안, docs ai-cart-plan.md 2절).
 * 데이터: 초안 응답(POST·GET·PATCH /api/ai-cart/drafts)의 menus[] 한 건 + 화면이 더한 개수·금액.
 *
 * 위에서 아래로:
 * 0. 결제한 장바구니(paidOrderId)면 머리에 "결제 완료" 뱃지가 붙고, 버튼이 [주문 보기](주문 상세로) · [새 장바구니로] → copy 로 바뀐다.
 *    뱃지는 연한 알약 모양(점 포함). [주문 보기]·[새 장바구니로] 는 [장바구니에 담기]·[결제하기] 와 같은 모양(soft · primary)이다.
 *    결제한 장바구니는 바꿀 수 없다 — 나머지 버튼을 눌렀을 때 막고 안내하는 것은 화면이 한다
 * 1-1. 적용된 건강 정보 (큰 제목) — 내용은 conditions 슬롯 (알레르기·다이어트 줄). 조건은 대화 하나에 하나라, 메뉴가 여러 개면 화면이 첫 메뉴에만 넣는다
 * 1. 맨 위 (summary): 전체 N개 · 금액 + [장바구니에 담기] → commit, [결제하기] → pay (화면이 "이 상품들로 주문할까요?" 를 띄우고 장바구니를 거치지 않고 주문서로)
 * 3. 담긴 상품 ⓘ — ⓘ 를 누르면 기본으로 고른 기준을 보여 준다. 줄마다 ↻ → change, ✕ → remove (DraftItemRow)
 *    이 요리의 완제품이 있으면 (menu.readyMeals) 아래에 [완제품 살펴보기 ›] → readyMeals. 완제품은 자동으로 담지 않는다 (2026-12-21)
 * 4. 빠진 재료 — 이유별로 묶고 (이유 앞에 아이콘) 재료는 모두 칩으로 (missingGroups): 상품이 없어요 · 알레르기가 든 상품뿐 · 품절은 누를 수 없는 칩 (+ 없음),
 *    알레르기 표시가 없음은 [재료 직접 고르기 ›] → confirm, 직접 뺐어요 · 집에 있어요는 [+ 재료] → add (2026-12-21)
 * 5. 추가해도 좋을 재료 — 취향 재료·기본 조미료 (안 담음·집에 있음). ✕로 뺀 취향 재료도 여기로 돌아온다
 *    [추가하기]·칩을 누르면 바로 담는다 (add → PATCH 한 번). 담을 상품이 없으면 빠진 재료로 옮겨 이유를 보인다
 *
 * 2~5 는 모두 같은 섹션 모양이다 (SectionCard divided: 위 구분선 + 15px 제목). 시트의 "왜 이렇게 담았나요"도 같다.
 *
 * 바꾸기 요청은 화면(페이지)이 보낸다 — 여기서는 무엇을 눌렀는지만 알린다.
 */
import { computed, ref } from 'vue'
import type { DraftIngredientResponse, DraftItemResponse, DraftMenuResponse } from '@/types/domain'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseBadge from '@/components/base/BaseBadge.vue'
import SectionCard from './SectionCard.vue'
import BaseChip from '@/components/base/BaseChip.vue'
import BaseIcon from '@/components/base/BaseIcon.vue'
import NoticeBanner from './NoticeBanner.vue'
import DraftItemRow from './DraftItemRow.vue'
import { addableIngredients, missingGroups, slotNames } from '@/utils/aiCartDraft'
import { won } from '@/utils/format'

const props = withDefaults(
  defineProps<{
    menu: DraftMenuResponse
    /** 담긴 상품 수 (머리에 보인다) */
    count: number
    /** 담긴 상품 판매가 합(원). 표시용 */
    amount: number
    /** 바꾸는 중이라 버튼·칩을 막을 때 */
    disabled?: boolean
    /** 이 장바구니로 결제한 주문 id. 있으면 결제 완료 표시와 [주문 보기]·[새 장바구니로] */
    paidOrderId?: number | null
    /** 맨 위에 전체 개수·금액과 [장바구니에 담기]·[결제하기] 를 보일지. 합계와 버튼은 장바구니 전체 것이라, 메뉴가 여러 개면 화면이 첫 메뉴에만 켠다 */
    summary?: boolean
  }>(),
  { disabled: false, paidOrderId: null, summary: true },
)

defineEmits<{
  /** [장바구니에 담기] */
  commit: []
  /** [결제하기] — 장바구니에 담지 않고 이 상품들로 주문 (화면이 확인 시트를 띄운다) */
  pay: []
  /** [새 장바구니로] — 결제한 장바구니를 같은 상품으로 복제 */
  copy: []
  /** ↻ 눌림 → 다른 상품 (후보 화면) */
  change: [item: DraftItemResponse]
  /** ✕ 눌림 → 이 상품 빼기 */
  remove: [item: DraftItemResponse]
  /** 재료 칩 눌림 → 이 칸 담기 */
  add: [slotId: number]
  /** [재료 직접 고르기] 눌림 → 알레르기 표시가 없는 상품을 경고와 함께 보고 고르기 */
  confirm: [slotId: number]
  /** [완제품 살펴보기] 눌림 → 이 요리의 완제품 목록 */
  readyMeals: []
}>()

defineSlots<{
  /** 맨 위 "적용된 건강 정보" 내용 (알레르기·다이어트 줄). 메뉴가 여러 개면 첫 메뉴에만 넣는다 */
  conditions?(): unknown
}>()

const optionalOnes = computed(() => addableIngredients(props.menu).filter((i) => i.type !== 'REQUIRED'))
const missing = computed(() => missingGroups(props.menu))
const covers = (item: DraftItemResponse) => slotNames(props.menu, item.slotIds)
const chipLabel = (i: DraftIngredientResponse) => `+ ${i.ingredient}${i.state === 'HOME' ? ' (집에 있음)' : ''}`

/** ⓘ 기본값 기준 보기 */
const showBasis = ref(false)
</script>

<template>
  <section class="draft-menu">
    <div v-if="summary" class="draft-menu__head">
      <span class="draft-menu__sum tabular">전체 {{ count }}개 · {{ won(amount) }}</span>
      <div v-if="paidOrderId" class="draft-menu__actions">
        <BaseButton variant="soft" size="sm" :to="`/orders/${paidOrderId}`">주문 보기</BaseButton>
        <BaseButton size="sm" :disabled="disabled" @click="$emit('copy')">새 장바구니로</BaseButton>
      </div>
      <div v-else class="draft-menu__actions">
        <BaseButton variant="soft" size="sm" :disabled="disabled || !count" @click="$emit('commit')">장바구니에 담기</BaseButton>
        <BaseButton size="sm" :disabled="disabled || !count" @click="$emit('pay')">결제하기</BaseButton>
      </div>
    </div>

    <div v-if="$slots.conditions" class="draft-menu__conditions">
      <h3 class="draft-menu__title">적용된 건강 정보</h3>
      <SectionCard divided>
        <slot name="conditions" />
      </SectionCard>
    </div>

    <h3 class="draft-menu__title">{{ menu.menuName }}<BaseBadge v-if="paidOrderId" tone="brand-soft" shape="pill" dot class="draft-menu__paid">결제 완료</BaseBadge></h3>

    <SectionCard divided title="담긴 상품">
      <template #action>
        <button
          type="button"
          class="draft-menu__info"
          :aria-expanded="showBasis"
          aria-label="상품을 고른 기준"
          @click="showBasis = !showBasis"
        >
          <BaseIcon name="info" :size="16" />
        </button>
      </template>
      <NoticeBanner v-if="showBasis">
        요리에 맞다고 판정된 상품 중 대표 상품 → 맞는 상품 순으로, 같으면 주원료 함량이 높은 상품을 골랐어요.
        상품 수는 가장 적게 담아요.
      </NoticeBanner>

      <div v-if="menu.items.length">
        <DraftItemRow
          v-for="item in menu.items"
          :key="item.productId"
          :item="item"
          :covers="covers(item)"
          editable
          :disabled="disabled"
          @change="$emit('change', item)"
          @remove="$emit('remove', item)"
        />
      </div>
      <p v-else class="draft-menu__empty">담긴 상품이 없어요.</p>

      <BaseButton v-if="menu.readyMeals.length" variant="outline" size="sm" block :disabled="disabled" @click="$emit('readyMeals')">
        {{ menu.menuName }} 완제품 {{ menu.readyMeals.length }}개 살펴보기 ›
      </BaseButton>
    </SectionCard>

    <SectionCard v-if="missing.length" divided title="빠진 재료">
      <div v-for="g in missing" :key="g.key" class="draft-menu__reason-group">
        <span class="draft-menu__reason"><BaseIcon :name="g.icon" :size="14" />{{ g.label }}</span>
        <div class="draft-menu__chips">
          <template v-for="i in g.items" :key="i.slotId">
            <BaseChip
              v-if="g.action"
              tone="outline"
              :disabled="disabled"
              @click="g.action === 'ADD' ? $emit('add', i.slotId) : $emit('confirm', i.slotId)"
            >
              {{ g.action === 'ADD' ? `+ ${i.ingredient}` : `${i.ingredient} 직접 고르기 ›` }}
            </BaseChip>
            <!-- 담을 상품이 없다: 누를 수 없으니 + 없이 이름만 -->
            <BaseChip v-else tone="outline" readonly>{{ i.ingredient }}</BaseChip>
          </template>
        </div>
      </div>
    </SectionCard>

    <SectionCard v-if="optionalOnes.length" divided title="추가해도 좋을 재료">
      <div class="draft-menu__chips">
        <BaseChip v-for="i in optionalOnes" :key="i.slotId" tone="outline" :disabled="disabled" @click="$emit('add', i.slotId)">
          {{ chipLabel(i) }}
        </BaseChip>
      </div>
    </SectionCard>
  </section>
</template>

<style scoped>
.draft-menu {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

/* 메뉴가 여러 개면 메뉴 사이를 선으로 나눈다 */
.draft-menu + .draft-menu {
  margin-top: var(--space-3);
  padding-top: var(--space-5);
  border-top: 1px solid var(--color-border-strong);
}

.draft-menu__conditions {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
}

.draft-menu__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.draft-menu__actions {
  display: flex;
  flex-shrink: 0;
  gap: var(--space-2);
}

.draft-menu__title {
  font-size: var(--text-3xl);
  font-weight: var(--weight-black);
}

.draft-menu__paid {
  margin-left: var(--space-2);
  vertical-align: middle;
}

.draft-menu__sum {
  font-size: var(--text-lg);
  font-weight: var(--weight-bold);
}

.draft-menu__info {
  width: var(--size-touch);
  height: var(--size-touch);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: calc(var(--space-3) * -1) 0;
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  cursor: pointer;
}

.draft-menu__empty {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.draft-menu__reason-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.draft-menu__reason-group + .draft-menu__reason-group {
  margin-top: var(--space-1);
}

.draft-menu__reason {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.draft-menu__chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1-5);
}
</style>
