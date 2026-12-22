<script setup lang="ts">
/**
 * 대화 말풍선 (AI 장보기). user=오른쪽 초록, assistant=왼쪽 흰색 (avatar 를 주면 왼쪽에 캐릭터 그림. 배경이 투명한 그림을 그대로 보인다).
 * 초안·진행 상황처럼 내용이 큰 답은 말풍선이 아니라 SectionCard 로 그린다.
 */
withDefaults(
  defineProps<{
    /** 답변 대기 중 발광 효과 */
    thinking?: boolean
    /** 메시지 발신자 */
    role?: 'user' | 'assistant'
    /** assistant 말풍선 왼쪽에 띄울 얼굴 이미지 주소. 비우면 얼굴 없이 */
    avatar?: string
    /** 얼굴 이미지 대체 글 (말하는 이 이름) */
    avatarAlt?: string
  }>(),
  { role: 'assistant', avatar: undefined, avatarAlt: '' },
)

defineSlots<{
  /** 기본 이미지 대신 사용할 발신자 그림 */
  avatar?(): unknown
  /** 말 내용 */
  default(): unknown
}>()
</script>

<template>
  <div class="chat-bubble" :class="[`chat-bubble--${role}`, { 'chat-bubble--thinking': thinking }]">
    <slot v-if="role === 'assistant'" name="avatar">
      <img v-if="avatar" :src="avatar" :alt="avatarAlt" class="chat-bubble__avatar" />
    </slot>
    <p class="chat-bubble__text"><slot /></p>
  </div>
</template>

<style scoped>
.chat-bubble {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
}

.chat-bubble__avatar,
.chat-bubble :slotted(img),
.chat-bubble :slotted(.agent-avatar),
.chat-bubble :slotted(.agent-profile) {
  flex: none;
  width: 40px;
  height: 36px;

  /* 배경이 투명한 캐릭터 그림: 원·테두리 없이 그대로 보인다 */
  object-fit: contain;
}

.chat-bubble :slotted(.agent-avatar),
.chat-bubble :slotted(.agent-profile) {
  height: 40px;
}

.chat-bubble--user {
  justify-content: flex-end;
}

.chat-bubble__text {
  max-width: 82%;
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-lg);
  font-size: var(--text-md);
  line-height: 1.5;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.chat-bubble--user .chat-bubble__text {
  background: var(--color-bg-brand);
  color: var(--color-text-on-brand);
}

.chat-bubble--assistant .chat-bubble__text {
  background: var(--color-bg-surface);
  color: var(--color-text-primary);
}

@media (prefers-reduced-motion: no-preference) {
  .chat-bubble--thinking {
    animation: thinking 1.2s ease-in-out infinite alternate;
  }
}

@keyframes thinking {
  to {
    filter: drop-shadow(0 2px 6px var(--color-border-brand-dashed));
  }
}
</style>
