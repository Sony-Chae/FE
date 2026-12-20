<script setup lang="ts">
/**
 * 대화 말풍선 (AI 장보기). user=오른쪽 초록, assistant=왼쪽 흰색 (avatar 를 주면 왼쪽에 동그란 얼굴).
 * 초안·진행 상황처럼 내용이 큰 답은 말풍선이 아니라 SectionCard 로 그린다.
 */
withDefaults(
  defineProps<{
    /** 누가 말했는지 */
    role?: 'user' | 'assistant'
    /** assistant 말풍선 왼쪽에 띄울 얼굴 이미지 주소. 비우면 얼굴 없이 */
    avatar?: string
    /** 얼굴 이미지 대체 글 (말하는 이 이름) */
    avatarAlt?: string
  }>(),
  { role: 'assistant', avatar: undefined, avatarAlt: '' },
)

defineSlots<{
  /** 말 내용 */
  default(): unknown
}>()
</script>

<template>
  <div class="chat-bubble" :class="`chat-bubble--${role}`">
    <img v-if="avatar && role === 'assistant'" :src="avatar" :alt="avatarAlt" class="chat-bubble__avatar" />
    <p class="chat-bubble__text"><slot /></p>
  </div>
</template>

<style scoped>
.chat-bubble {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
}

.chat-bubble__avatar {
  flex: none;
  width: 36px;
  height: 36px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  object-fit: cover;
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
</style>
