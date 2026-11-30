<script setup lang="ts">
/**
 * 상품 썸네일. 이미지가 없으면 톤 배경 + 상품명 첫 글자를 보여 준다.
 * 와이어프레임의 일러스트 자리. 실제 연동 시 src만 넘기면 된다.
 */
import type { Tone } from '@/types/domain'

withDefaults(
  defineProps<{
    /** 상품명 (대체 텍스트·이니셜에 사용) */
    name: string
    /** 배경 톤 */
    tone?: Tone
    /** 이미지 URL */
    src?: string
    /** 한 변 크기(px). 목록 84, 주문 56~64, 홈 카드 112 */
    size?: number
    /** 흑백 처리 (매진) */
    muted?: boolean
  }>(),
  { tone: 'neutral', size: 84, muted: false },
)
</script>

<template>
  <div
    class="product-thumb"
    :class="[`product-thumb--${tone}`, { 'product-thumb--muted': muted }]"
    :style="{ width: `${size}px`, height: `${size}px` }"
  >
    <img v-if="src" :src="src" :alt="name" class="product-thumb__img" />
    <span v-else class="product-thumb__initial" aria-hidden="true">{{ name.slice(0, 1) }}</span>
  </div>
</template>

<style scoped>
.product-thumb {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: var(--radius-md);
}

.product-thumb__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-thumb__initial {
  font-size: 1.6em;
  font-weight: var(--weight-black);
  color: var(--color-text-secondary);
  opacity: 0.6;
}

.product-thumb--muted {
  filter: grayscale(1);
  opacity: 0.5;
}

.product-thumb--red { background: var(--tint-red); }
.product-thumb--green { background: var(--tint-green); }
.product-thumb--blue { background: var(--tint-blue); }
.product-thumb--yellow { background: var(--tint-yellow); }
.product-thumb--orange { background: var(--tint-orange); }
.product-thumb--purple { background: var(--tint-purple); }
.product-thumb--neutral { background: var(--tint-neutral); }
</style>
