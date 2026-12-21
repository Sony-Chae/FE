<script setup lang="ts">
/**
 * 상품 썸네일. 이미지가 없으면 톤 배경 + 상품명 첫 글자를 보여 준다.
 * 이미지 주소가 깨져 있어도 첫 글자로 대신한다. fluid면 size 대신 부모 너비에 맞춘 정사각형이 된다.
 */
import { ref, watch } from 'vue'
import type { Tone } from '@/types/domain'

const props = withDefaults(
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
    /** 부모 너비를 채우는 정사각형 (2열 상품 목록). size는 무시한다 */
    fluid?: boolean
    /** 상세 화면의 흰 배경 중앙에 배치 */
    hero?: boolean
  }>(),
  { tone: 'neutral', size: 84, muted: false, fluid: false },
)

/** 이미지를 못 불러왔는지 */
const failed = ref(false)
watch(
  () => props.src,
  () => (failed.value = false),
)
</script>

<template>
  <div v-if="hero" class="product-hero">
    <ProductThumb v-bind="$props" :hero="false" />
  </div>
  <div
    v-else
    class="product-thumb"
    :class="[`product-thumb--${tone}`, { 'product-thumb--muted': muted, 'product-thumb--fluid': fluid, 'product-thumb--photo': src && !failed }]"
    :style="fluid ? undefined : { width: `${size}px`, height: `${size}px` }"
  >
    <img v-if="src && !failed" :src="src" :alt="name" loading="lazy" class="product-thumb__img" @error="failed = true" />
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

.product-thumb--fluid {
  width: 100%;
  aspect-ratio: 1;
}

/* 상품 사진은 대개 흰 배경이라 흰 바탕·흰 카드 위에서 경계가 사라진다. 사진 위에 옅은 테두리를 그린다 */
.product-thumb--photo {
  outline: 1px solid var(--color-border);
  outline-offset: -1px;
}

.product-thumb__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-thumb__initial {
  font-size: var(--text-initial);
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

.product-hero {
  position: relative;
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg-surface);
}
</style>
