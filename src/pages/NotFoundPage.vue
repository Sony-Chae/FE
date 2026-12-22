<script setup lang="ts">
/** 존재하지 않는 주소 안내. API 호출 없이 홈이나 상품 목록으로 돌아간다. */
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import BaseButton from '@/components/base/BaseButton.vue'
</script>

<template>
  <PageLayout background="cream">
    <template #header><AppHeader title="페이지 안내" back-fallback="/" /></template>
    <StatusHero panel eyebrow="404" title="찾으시는 페이지가 없어요" icon="search" tone="neutral">
      주소가 바뀌었거나 더 이상 열 수 없는 페이지예요.<br />채소니와 다른 장보기를 시작해 볼까요?
      <template #actions>
        <BaseButton block to="/">홈으로 가기</BaseButton>
        <BaseButton variant="outline" block to="/products">상품 둘러보기</BaseButton>
      </template>
    </StatusHero>
  </PageLayout>
</template>
