<script setup lang="ts">
/**
 * 홈에서 AI 장보기로 이동하거나 대화 중에도 유지되는 캐릭터와 소개를 보여 준다. API 호출은 부모가 맡는다.
 * 머리말: 홈(compact)은 "[사용자명]님의 건강을 지키는 채소니 AI" (이름이 없으면 "건강을 지키는 채소니 AI"), 채팅방은 "채소니 AI".
 * 이름은 홈이 auth.user.nickname 으로 넘긴다.
 */
import AgentAvatar from '@/components/composite/AgentAvatar.vue'
import { RouterLink } from 'vue-router'

defineProps<{
  /** 홈에서 장보기 링크로 사용 */
  compact?: boolean
  /** 사용자 이름 (닉네임). 홈(compact) 머리말 "OO님의 건강을 지키는" 에 쓴다. 없으면 이름 없이 */
  userName?: string | null
}>()
</script>

<template>
  <component :is="compact ? RouterLink : 'div'" :to="compact ? '/ai-cart' : undefined" class="agent" :class="{ 'agent--compact': compact }">
    <AgentAvatar animated :motion="compact ? 'lively' : 'gentle'" class="agent__avatar" />
    <div>
      <span class="agent__label">
        <template v-if="compact">{{ userName ? `${userName}님의 ` : '' }}건강을 지키는 </template>채소니 AI
      </span>
      <h2>오늘 뭐 해 먹을까요?</h2>
      <span v-if="compact" class="agent__link">함께 장보기 ↗</span>
      <p v-else>메뉴를 알려주면 재료를 골라드려요.<br />담은 상품의 건강 정보에 맞춰 살펴볼게요.</p>
    </div>
  </component>
</template>

<style scoped>
.agent {
  text-decoration: none;
  text-align: center;
  padding: var(--space-6) var(--space-3);

  /* 채팅방에서는 페이지(PageLayout agent)가 그라데이션을 깔고, 여기는 캐릭터 뒤 흰 빛만 둔다 */
  background: radial-gradient(ellipse at 50% 24%, var(--color-bg-surface), transparent 50%);
  color: var(--color-text-primary);
}

.agent__avatar {
  display: block;
  width: 148px;
  height: auto;
  margin: 0 auto var(--space-4);
  filter: drop-shadow(0 10px 10px var(--color-border-brand-dashed));
}

.agent__label {
  color: var(--color-text-brand-strong);
  font-weight: var(--weight-bold);
}

.agent h2 {
  margin: var(--space-1) 0 var(--space-2);
  font-size: var(--text-4xl);
  font-weight: var(--weight-heavy);
  line-height: var(--leading-snug);
  word-break: keep-all;
}

.agent p {
  color: var(--color-text-secondary);
  word-break: keep-all;
}

.agent--compact {
  border-radius: var(--radius-xl);
  background: radial-gradient(ellipse at 50% 24%, var(--color-bg-surface), transparent 50%), var(--gradient-agent);
  display: flex;
  flex-direction: row-reverse;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-5);
  text-align: left;
}

.agent--compact .agent__avatar {
  width: 34%;
  margin: 0;
}

.agent--compact h2 {
  font-size: var(--text-agent);
  margin-bottom: var(--space-4);
}

.agent__link {
  display: inline-block;
  border-radius: var(--radius-full);
  background: var(--color-bg-inverse);
  color: var(--color-text-on-inverse);
  font-weight: var(--weight-semibold);
  padding: var(--space-2) var(--space-4);
}
</style>
