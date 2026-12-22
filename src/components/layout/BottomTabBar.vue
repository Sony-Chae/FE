<script setup lang="ts">
/**
 * 하단 탭바 (홈 / 채소니 AI / 지갑 / 마이). 채소니 AI는 원형 얼굴 프로필로 표시한다. 채소니 AI 탭은 AI 장보기 화면(/ai-cart)으로 간다.
 * AI 장보기 화면은 입력창이 하단을 쓰므로 탭바 없이 뒤로가기로 돌아온다. 쿠폰함은 쿠폰 받기 화면의 [내 쿠폰함]으로 들어간다.
 * 타임세일 탭은 타임세일 화면을 붙일 때 추가한다.
 * 활성 탭은 현재 라우트의 meta.tab 으로 자동 결정된다. (router/index.ts 참고)
 * 탭 루트 화면(PageLayout footer 슬롯)에서만 쓰고, 하위 화면은 BottomCTA를 쓴다.
 */
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import BaseIcon, { type IconName } from '@/components/base/BaseIcon.vue'
import AgentAvatar from '@/components/composite/AgentAvatar.vue'

export type TabKey = 'home' | 'ai-cart' | 'wallet' | 'my'

const props = defineProps<{
  /** 강제로 활성 탭 지정 (Storybook 등 라우트 밖에서 쓸 때) */
  active?: TabKey
}>()

const route = useRoute()
const current = computed(() => props.active ?? (route.meta.tab as TabKey | undefined))

const tabs: { key: TabKey; label: string; icon: IconName; to: string }[] = [
  { key: 'home', label: '홈', icon: 'home', to: '/' },
  { key: 'ai-cart', label: '채소니 AI', icon: 'sparkle', to: '/ai-cart' },
  { key: 'wallet', label: '지갑', icon: 'wallet', to: '/wallet' },
  { key: 'my', label: '마이', icon: 'user', to: '/my' },
]
</script>

<template>
  <nav aria-label="하단 메뉴" class="tab-bar">
    <RouterLink
      v-for="tab in tabs"
      :key="tab.key"
      :to="tab.to"
      class="tab-bar__item"
      :class="{ 'tab-bar__item--active': current === tab.key }"
      :aria-current="current === tab.key ? 'page' : undefined"
    >
      <AgentAvatar v-if="tab.key === 'ai-cart'" profile class="tab-bar__avatar" aria-hidden="true" />
      <BaseIcon v-else :name="tab.icon" :stroke-width="current === tab.key ? 2.2 : 2" />
      {{ tab.label }}
    </RouterLink>
  </nav>
</template>

<style scoped>
.tab-bar {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  height: calc(var(--size-tabbar) + var(--safe-bottom));
  padding-bottom: var(--safe-bottom);
  background: var(--color-bg-surface);
  border-top: 1px solid var(--color-border);
}

.tab-bar__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  font-weight: var(--weight-semibold);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  text-decoration: none;
}

.tab-bar .tab-bar__avatar {
  width: var(--space-7);
  height: var(--space-7);
}

.tab-bar__item--active .tab-bar__avatar {
  border-color: var(--color-brand);
  box-shadow: 0 0 0 1px var(--color-brand);
}

.tab-bar__item--active {
  color: var(--color-text-brand);
  font-weight: var(--weight-heavy);
}
</style>
