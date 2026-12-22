<script setup lang="ts">
/**
 * 모든 페이지의 최상위 틀. 모바일 앱 화면 폭(최대 480px)을 가운데 정렬하고,
 * header / 본문 / footer(하단 고정 영역) 슬롯을 제공한다.
 *
 * - footer 슬롯에는 BottomTabBar 또는 BottomCTA 중 하나를 넣는다.
 * - footer는 position: sticky라서 본문이 짧으면 화면 맨 아래, 길면 스크롤해도 하단에 붙는다.
 *   (fixed와 달리 본문에 padding-bottom을 계산해 줄 필요가 없음)
 * - 높이는 100dvh: 모바일 브라우저 주소창이 접히고 펴져도 정확한 높이를 쓴다.
 */
withDefaults(
  defineProps<{
    /** 배경. app=기본 회색(흰 섹션), surface=흰 페이지(홈·상품 목록·주문 관리·주문서), agent=채소니 그라데이션(AI 장보기 채팅방), brand=브랜드 모스 그린, cream=로그인 밀크 크림 */
    background?: 'app' | 'brand' | 'surface' | 'agent' | 'cream'
    /** 본문 좌우·상하 패딩을 넣을지. 히어로가 화면 끝까지 붙는 페이지는 false */
    padded?: boolean
  }>(),
  { background: 'app', padded: true },
)

defineSlots<{
  /** 상단 헤더 (AppHeader) */
  header?(): unknown
  /** 본문 */
  default(): unknown
  /** 하단 고정 영역 (BottomTabBar | BottomCTA) */
  footer?(): unknown
}>()
</script>

<template>
  <div class="page-layout" :class="`page-layout--${background}`">
    <slot name="header" />
    <main class="page-layout__main" :class="{ 'page-layout__main--padded': padded }">
      <slot />
    </main>
    <div v-if="$slots.footer" class="page-layout__footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<style scoped>
.page-layout {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: var(--app-max-width);
  min-height: 100dvh;
  margin: 0 auto;
  overflow-x: clip; /* hidden은 스크롤 컨테이너를 만들어 footer sticky가 깨짐 */
}

.page-layout--app {
  background: var(--color-bg-page);
}

.page-layout--cream {
  background: var(--color-bg-cream);
}

.page-layout--brand {
  background: var(--color-bg-brand);
  color: var(--color-text-on-brand);
}

/* 흰 페이지에서는 섹션도 흰색이라 섹션 좌우 여백을 없애 본문 가장자리에 맞춘다 */
.page-layout--surface {
  --section-inset-x: 0;

  background: var(--color-bg-surface);
}

/*
 * 그라데이션을 화면(뷰포트)에 고정해 깔아 스크롤해도 그대로다.
 * 하단 입력 영역(BottomCTA)도 같은 크기 그라데이션의 아래쪽을 그려서 이어져 보인다
 */
.page-layout--agent {
  --bottom-cta-bg: var(--gradient-agent) center bottom / 100% 100dvh no-repeat;
  --bottom-cta-border: 0;

  isolation: isolate;
}

.page-layout--agent::before {
  content: '';
  position: fixed;
  inset: 0;
  z-index: -1;
  max-width: var(--app-max-width);
  margin-inline: auto;
  background: var(--gradient-agent);
}

.page-layout__main {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-stack);
}

.page-layout__main--padded {
  padding: var(--space-4) var(--space-page-x) var(--space-6);
}

.page-layout__footer {
  position: sticky;
  bottom: 0;
  z-index: var(--z-sticky);
}
</style>
