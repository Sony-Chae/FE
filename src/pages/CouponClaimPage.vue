<script setup lang="ts">
/**
 * 쿠폰 받기 — 오늘의 회차 쿠폰(12·14·16·20시)과 특별 쿠폰을 선착순으로 받는다. 비로그인도 볼 수 있고, 받을 때 로그인한다.
 * API(쿠폰)
 * - GET /api/coupons/today, GET /api/coupons — 목록. 특별 쿠폰을 이미 받았는지는 GET /api/users/me/coupons로 확인한다 (로그인했을 때)
 * - GET /api/coupons/{couponId}/stock — 발급 중인 쿠폰의 남은 수량 (화면이 보일 때 3초마다)
 * - POST /api/users/me/coupons { couponId } — 받기
 * 오픈·마감 시각이 되면 목록을 다시 불러와 상태를 바꾼다.
 */
import BaseText from '@/components/base/BaseText.vue'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { applyStock, claimCoupon, fetchCouponStock, fetchSpecialCoupons, fetchTodayCoupons, type ClaimableCoupon } from '@/api/coupons'
import { toApiError } from '@/api/http'
import PageLayout from '@/components/layout/PageLayout.vue'
import BaseLoading from '@/components/base/BaseLoading.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import CouponReceiveCard from '@/components/composite/CouponReceiveCard.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import { useAuthStore } from '@/stores/auth'
import { useLoginPromptStore } from '@/stores/loginPrompt'

const STOCK_INTERVAL = 3_000

const route = useRoute()
const auth = useAuthStore()
const loginPrompt = useLoginPromptStore()

const today = ref<ClaimableCoupon[]>([])
const special = ref<ClaimableCoupon[]>([])
const all = computed(() => [...today.value, ...special.value])
const loading = ref(true)
const error = ref('')

const load = async () => {
  error.value = ''
  try {
    const [t, s] = await Promise.all([fetchTodayCoupons(), fetchSpecialCoupons(auth.isLoggedIn)])
    // 방금 받은 쿠폰은 서버 저장이 조금 늦을 수 있어(202) 이 화면에서 알게 된 결과를 이어받는다
    const known = new Map(special.value.map((c) => [c.promo.id, c.status]))
    today.value = t
    special.value = s.map((c) => {
      const before = known.get(c.promo.id)
      return before === 'claimed' || before === 'already' ? { ...c, status: before } : c
    })
  } catch (e) {
    error.value = toApiError(e).message
  } finally {
    loading.value = false
  }
}

const claim = async (coupon: ClaimableCoupon) => {
  if (!auth.isLoggedIn) {
    loginPrompt.ask(route.fullPath)
    return
  }
  error.value = ''
  coupon.status = 'claiming'
  const result = await claimCoupon(coupon.promo.id)
  coupon.status = result.status
  error.value = result.message ?? ''
}

/** 남은 수량만 가볍게 갱신한다. 실패하면 다음 차례에 다시 한다 */
const pollStock = () => {
  if (document.hidden) return
  for (const coupon of all.value) {
    if (coupon.status !== 'available') continue
    fetchCouponStock(coupon.promo.id)
      .then((stock) => applyStock(coupon, stock))
      .catch(() => {})
  }
}

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  load()
  timer = setInterval(pollStock, STOCK_INTERVAL)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <PageLayout>
    <template #header>
      <AppHeader title="쿠폰 받기">
        <template #actions><BaseButton variant="ghost" size="sm" to="/coupons">내 쿠폰함</BaseButton></template>
      </AppHeader>
    </template>

    <template v-if="error">
      <StatusHero panel compact title="쿠폰을 불러오지 못했어요" icon="refresh" tone="neutral">{{ error }}</StatusHero>
      <BaseButton variant="outline" size="md" block @click="load">새로고침</BaseButton>
    </template>
    <BaseLoading v-if="loading" :mode="all.length ? 'inline' : 'rows'" label="쿠폰을 불러오고 있어요" />
    <BaseText v-else-if="!error && !all.length" as="p" variant="status">지금 받을 수 있는 쿠폰이 없어요</BaseText>

    <section v-if="today.length" class="claim__section">
      <BaseText as="h2" variant="section">오늘의 쿠폰</BaseText>
      <CouponReceiveCard v-for="c in today" :key="c.promo.id" :promo="c.promo" :status="c.status" @claim="claim(c)" @timeout="load" />
    </section>

    <section v-if="special.length" class="claim__section">
      <BaseText as="h2" variant="section">특별 쿠폰</BaseText>
      <CouponReceiveCard v-for="c in special" :key="c.promo.id" :promo="c.promo" :status="c.status" @claim="claim(c)" @timeout="load" />
    </section>

    <NoticeBanner>받은 쿠폰은 <strong>받은 때부터 7일</strong> 동안 쓸 수 있어요. 선착순이라 수량이 끝나면 더 받을 수 없어요.</NoticeBanner>
  </PageLayout>
</template>

<style scoped>
.claim__section {
  display: flex;
  flex-direction: column;
  gap: var(--space-2-5);
}
</style>
