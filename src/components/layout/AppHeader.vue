<script setup lang="ts">
/**
 * 상단 헤더.
 * - back: 뒤로가기 + 제목 (주문서, 주문 상세, 배송지 등 하위 화면). showCart면 오른쪽에 장바구니 버튼 (상품 상세)
 * - back·title + showNotice: 오른쪽에 알림 종. 결제처럼 집중해야 하는 화면에는 켜지 않는다.
 * - title: 큰 제목만 (쿠폰함, 주문 내역 등 탭 루트 화면). 아래 slot에 탭/필터를 넣는다.
 * - home: 로고 + (선택) 동네 + 알림 종 + 장바구니 (홈 전용). 아래 slot에 검색창을 넣는다.
 * - back + search slot: 제목 자리에 검색창 (검색, 검색 결과)
 *   장바구니 버튼은 cart-click을 보낸다 → 화면에서 /cart로 이동.
 */
import type { RouteLocationRaw } from 'vue-router'
import BaseIcon from '@/components/base/BaseIcon.vue'
import { useGoBack } from '@/composables/useGoBack'
import logo from '@/assets/chaesoni-logo-3d-v2.png'

withDefaults(
  defineProps<{
    variant?: 'back' | 'title' | 'home'
    /** 제목 (home에서는 무시) */
    title?: string
    /** 뒤로가기 목적지. 어디서 왔든 항상 여기로 간다. 없으면 바로 전 화면 */
    backTo?: RouteLocationRaw
    /** backTo가 없고 전 화면도 없을 때(주소로 바로 열었을 때) 갈 곳. 기본은 홈 */
    backFallback?: RouteLocationRaw
    /** home: 현재 동네 이름. 비우면 동네 버튼을 숨김 */
    region?: string
    /** home·back(showCart): 장바구니 담긴 개수 */
    cartCount?: number
    /** back: 오른쪽에 장바구니 버튼 표시 */
    showCart?: boolean
    /** back·title: 오른쪽에 알림 종 표시 (home은 항상 표시) */
    showNotice?: boolean
    /** home·showNotice: 안 읽은 알림 수. 99개가 넘으면 99+ */
    noticeCount?: number
  }>(),
  { variant: 'back', title: '', region: '', cartCount: 0, showCart: false, showNotice: false, noticeCount: 0 },
)

defineEmits<{
  /** home: 동네 버튼 눌림 */
  'region-click': []
  /** home·back(showCart): 장바구니 버튼 눌림 */
  'cart-click': []
  /** home·showNotice: 알림 종 눌림 */
  'notice-click': []
}>()

defineSlots<{
  /** 헤더 아래쪽 (탭, 필터 칩, 검색창) */
  default?(): unknown
  /** back: 제목 대신 들어갈 검색창 (SearchInput) */
  search?(): unknown
  /** back: 오른쪽 액션 */
  actions?(): unknown
}>()

const goBack = useGoBack()
</script>

<template>
  <header class="app-header" :class="`app-header--${variant}`">
    <div v-if="variant === 'back'" class="app-header__bar">
      <button type="button" class="app-header__icon-btn" aria-label="뒤로" @click="goBack(backTo, backFallback)">
        <BaseIcon name="back" :stroke-width="2.2" />
      </button>
      <div v-if="$slots.search" class="app-header__search"><slot name="search" /></div>
      <h1 v-else class="app-header__title">{{ title }}</h1>
      <div class="app-header__actions">
        <slot name="actions" />
        <button
          v-if="showNotice"
          type="button"
          class="app-header__cart app-header__cart--plain"
          :aria-label="noticeCount > 0 ? `알림, 안 읽은 알림 ${noticeCount}개` : '알림'"
          @click="$emit('notice-click')"
        >
          <BaseIcon name="bell" />
          <span v-if="noticeCount > 0" class="app-header__cart-count" aria-hidden="true">{{ noticeCount > 99 ? '99+' : noticeCount }}</span>
        </button>
        <button
          v-if="showCart"
          type="button"
          class="app-header__cart app-header__cart--plain"
          :aria-label="`장바구니, ${cartCount}개 담김`"
          @click="$emit('cart-click')"
        >
          <BaseIcon name="cart" />
          <span v-if="cartCount > 0" class="app-header__cart-count" aria-hidden="true">{{ cartCount }}</span>
        </button>
      </div>
    </div>

    <div v-else-if="variant === 'title'" class="app-header__title-row">
      <h1 class="app-header__page-title">{{ title }}</h1>
      <button
        v-if="showNotice"
        type="button"
        class="app-header__cart app-header__cart--plain"
        :aria-label="noticeCount > 0 ? `알림, 안 읽은 알림 ${noticeCount}개` : '알림'"
        @click="$emit('notice-click')"
      >
        <BaseIcon name="bell" />
        <span v-if="noticeCount > 0" class="app-header__cart-count" aria-hidden="true">{{ noticeCount > 99 ? '99+' : noticeCount }}</span>
      </button>
    </div>

    <div v-else class="app-header__home">
      <div class="app-header__brand">
        <h1><img :src="logo" alt="채소니" class="app-header__logo" /></h1>
        <button v-if="region" type="button" class="app-header__region" @click="$emit('region-click')">{{ region }} ▾</button>
      </div>
      <div class="app-header__home-actions">
        <button
          type="button"
          class="app-header__cart"
          :aria-label="noticeCount > 0 ? `알림, 안 읽은 알림 ${noticeCount}개` : '알림'"
          @click="$emit('notice-click')"
        >
          <BaseIcon name="bell" />
          <span v-if="noticeCount > 0" class="app-header__cart-count" aria-hidden="true">{{ noticeCount > 99 ? '99+' : noticeCount }}</span>
        </button>
        <button
          type="button"
          class="app-header__cart"
          :aria-label="`장바구니, ${cartCount}개 담김`"
          @click="$emit('cart-click')"
        >
          <BaseIcon name="cart" />
          <span v-if="cartCount > 0" class="app-header__cart-count" aria-hidden="true">{{ cartCount }}</span>
        </button>
      </div>
    </div>

    <div v-if="$slots.default" class="app-header__below"><slot /></div>
  </header>
</template>

<style scoped>
.app-header {
  background: var(--color-bg-surface);
}

.app-header--back {
  border-bottom: 1px solid var(--color-border);
}

.app-header--title {
  padding: var(--space-4-5) var(--space-4-5) 0;
}

.app-header--home {
  padding: var(--space-3-5) var(--space-4-5) var(--space-3);
}

.app-header__bar {
  height: var(--size-header);
  padding: 0 var(--space-2);
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.app-header__actions {
  flex: none;
  display: flex;
  align-items: center;
}

.app-header__icon-btn {
  width: var(--size-touch);
  height: var(--size-touch);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.app-header__title {
  flex: 1 1 auto;
  font-size: var(--text-xl);
  font-weight: var(--weight-heavy);
}

.app-header__search {
  flex: 1 1 auto;
  min-width: 0;
}

/* 검색창 옆에 장바구니가 없으면 오른쪽 여백을 준다 */
.app-header__search:has(+ .app-header__actions:empty) {
  margin-right: var(--space-2);
}

.app-header__page-title {
  font-size: var(--text-3xl);
  font-weight: var(--weight-black);
}

/* 종이 있어도 제목 줄 높이가 늘지 않게 위아래로 겹친다 */
.app-header__title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.app-header__title-row .app-header__cart {
  margin: calc(var(--space-2) * -1) calc(var(--space-2) * -1) calc(var(--space-2) * -1) 0;
}

.app-header__home {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.app-header__brand {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.app-header__home-actions {
  display: flex;
  gap: var(--space-2);
}

.app-header__logo {
  display: block;
  width: auto;
  height: var(--space-10);
}

.app-header__region {
  min-height: 32px;
  padding: 0;
  border: 0;
  background: transparent;
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  cursor: pointer;
}

.app-header__cart {
  position: relative;
  width: var(--size-touch);
  height: var(--size-touch);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: var(--radius-md);
  background: var(--color-bg-app);
  cursor: pointer;
}

.app-header__cart--plain {
  background: transparent;
}

.app-header__cart-count {
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 18px;
  height: 18px;
  padding: 0 var(--space-1);
  border-radius: var(--radius-control);
  background: var(--color-sale);
  color: var(--color-text-on-brand);
  font-size: var(--text-caption);
  font-weight: var(--weight-heavy);
  display: flex;
  align-items: center;
  justify-content: center;
}

.app-header__below {
  margin-top: var(--space-2-5);
}

.app-header--back .app-header__below {
  margin: 0;
}
</style>
