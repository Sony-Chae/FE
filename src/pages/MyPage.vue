<script setup lang="ts">
/**
 * 마이 (하단 탭 "마이") — 내 정보, 쿠폰함 가기, 건강 정보(알레르기), 알림 켜기·끄기, 로그아웃, 회원 탈퇴. 로그인해야 들어올 수 있다.
 * 쿠폰함은 하단 탭에서 빠져 여기서 들어간다.
 * API
 * - (회원) GET·DELETE /api/users/me, POST /api/auth/logout
 * - (잔액) GET /api/wallet — 탈퇴 확인 시트에서 사라질 잔액을 알린다
 * - (알레르기) GET /api/allergens, GET·PUT /api/users/me/allergens — 저장하면 다음 AI 장보기가 이 알레르기로 시작한다.
 *   없으면 [등록하기], 있으면 [수정하기]. 시트를 열면 지금 등록된 알레르기가 골라진 채로 시작한다
 * - (다이어트 중) GET·PUT /api/users/me/diet — 켜 두면 다음 AI 장보기가 열량 낮은 상품을 우선한다
 * - (알림) GET·PUT /api/users/me/notification-settings
 */
import SheetHeader from '@/components/composite/SheetHeader.vue'
import { onMounted, ref } from 'vue'
import { toApiError } from '@/api/http'
import { fetchNotificationEnabled, updateNotificationEnabled } from '@/api/notifications'
import { fetchAllergens, fetchMyAllergens, fetchMyDiet, saveMyAllergens, saveMyDiet } from '@/api/aiCart'
import { fetchWallet } from '@/api/wallet'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomTabBar from '@/components/layout/BottomTabBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseSwitch from '@/components/base/BaseSwitch.vue'
import SettingRow from '@/components/base/SettingRow.vue'
import NoticeBanner from '@/components/composite/NoticeBanner.vue'
import SectionCard from '@/components/composite/SectionCard.vue'
import StatusHero from '@/components/composite/StatusHero.vue'
import SummaryRow from '@/components/composite/SummaryRow.vue'
import BottomSheet from '@/components/composite/BottomSheet.vue'
import AllergenPicker from '@/components/composite/AllergenPicker.vue'
import type { AllergenResponse } from '@/types/domain'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'
import { won } from '@/utils/format'
import { useRouter } from 'vue-router'

const router = useRouter()
const notifications = useNotificationStore()

const auth = useAuthStore()
const error = ref('')
const leaving = ref(false)

const run = async (action: () => Promise<unknown>) => {
  error.value = ''
  try {
    await action()
  } catch (e) {
    error.value = toApiError(e).message
  }
}

const logout = async () => {
  leaving.value = true
  // 성공하면 App.vue가 로그인 화면으로 보낸다
  await run(auth.logout)
  leaving.value = false
}

/* ---------- 회원 탈퇴 ---------- */
const withdrawOpen = ref(false)
/** null이면 조회하지 못했다 */
const balance = ref<number | null>(null)
/** 잔액을 조회해 시트를 여는 중 */
const withdrawLoading = ref(false)
const withdrawing = ref(false)
const openWithdraw = async () => {
  withdrawLoading.value = true
  balance.value = await fetchWallet().then((w) => w.balance, () => null)
  withdrawLoading.value = false
  withdrawOpen.value = true
}
const withdraw = async () => {
  withdrawing.value = true
  // 성공하면 App.vue가 로그인 화면으로 보낸다. 실패하면 시트를 닫아 뒤의 안내가 보이게 한다
  await run(auth.withdraw)
  withdrawOpen.value = false
  withdrawing.value = false
}

/* ---------- 알림 설정 ---------- */
/** null이면 아직 모른다 */
const enabled = ref<boolean | null>(null)
const saving = ref(false)
const toggle = async (next: boolean) => {
  const before = enabled.value
  enabled.value = next
  saving.value = true
  await run(async () => {
    try {
      enabled.value = await updateNotificationEnabled(next)
    } catch (e) {
      enabled.value = before
      throw e
    }
  })
  saving.value = false
}

/* ---------- 건강 정보 (다이어트 중) ---------- */
/** null이면 아직 모른다 */
const lowCalorie = ref<boolean | null>(null)
const dietSaving = ref(false)
const dietError = ref('')
const toggleDiet = async (value: boolean) => {
  dietSaving.value = true
  dietError.value = ''
  try {
    lowCalorie.value = await saveMyDiet(value)
  } catch (e) {
    dietError.value = toApiError(e).message
  } finally {
    dietSaving.value = false
  }
}

/* ---------- 건강 정보 (알레르기) ---------- */
/** null이면 아직 모른다 */
const myAllergens = ref<AllergenResponse[] | null>(null)
const allergens = ref<AllergenResponse[]>([])
const allergyOpen = ref(false)
const allergyPicked = ref<number[]>([])
const allergyError = ref('')
const allergySaving = ref(false)

const openAllergy = async () => {
  allergyError.value = ''
  allergyPicked.value = myAllergens.value?.map((a) => a.id) ?? []
  allergyOpen.value = true
  if (allergens.value.length) return
  try {
    allergens.value = (await fetchAllergens()).allergens
  } catch (e) {
    allergyError.value = toApiError(e).message
  }
}
const saveAllergy = async () => {
  allergySaving.value = true
  allergyError.value = ''
  try {
    myAllergens.value = (await saveMyAllergens(allergyPicked.value)).allergens
    allergyOpen.value = false
  } catch (e) {
    allergyError.value = toApiError(e).message
  } finally {
    allergySaving.value = false
  }
}

onMounted(() =>
  run(() =>
    Promise.all([
      auth.loadUser(),
      fetchNotificationEnabled().then((value) => {
        enabled.value = value
      }),
      fetchMyAllergens().then((value) => {
        myAllergens.value = value.allergens
      }),
      fetchMyDiet().then((value) => {
        lowCalorie.value = value
      }),
    ]),
  ),
)
</script>

<template>
  <PageLayout>
    <template #header><AppHeader variant="title" title="마이" show-notice :notice-count="notifications.unread" @notice-click="router.push('/notifications')" /></template>

    <NoticeBanner v-if="error" dot>{{ error }}</NoticeBanner>

    <SectionCard v-if="auth.user" :title="`${auth.user.nickname ?? '회원'}님`">
      <SummaryRow v-if="auth.user.email" label="이메일" :value="auth.user.email" />
      <SummaryRow label="로그인 방식" :value="auth.user.provider === 'KAKAO' ? '카카오' : auth.user.provider" />
    </SectionCard>

    <SectionCard title="쇼핑">
      <SummaryRow label="주문내역">
        <BaseButton variant="ghost" size="sm" to="/orders" aria-label="주문내역 보기">보기</BaseButton>
      </SummaryRow>
      <SummaryRow label="쿠폰함">
        <BaseButton variant="ghost" size="sm" to="/coupons">보기</BaseButton>
      </SummaryRow>
    </SectionCard>

    <SectionCard v-if="myAllergens !== null" title="건강 정보">
      <SettingRow label="알레르기" :description="myAllergens.map((a) => a.name).join(' · ') || '등록한 알레르기가 없어요'">
        <template #action>
          <BaseButton variant="ghost" size="sm" @click="openAllergy">{{ myAllergens.length ? '수정하기' : '등록하기' }}</BaseButton>
        </template>
      </SettingRow>
      <BaseSwitch
        v-if="lowCalorie !== null"
        :model-value="lowCalorie"
        label="다이어트"
        :description="lowCalorie ? 'AI 장보기가 같은 재료 중 100g당 열량이 낮은 상품을 먼저 골라요' : '켜면 AI 장보기가 열량이 낮은 상품을 먼저 골라요'"
        :disabled="dietSaving"
        @update:model-value="toggleDiet"
      />
      <NoticeBanner v-if="dietError" dot>{{ dietError }}</NoticeBanner>
    </SectionCard>

    <SectionCard v-if="enabled !== null" title="알림">
      <BaseSwitch
        :model-value="enabled"
        label="재입고 알림"
        :description="enabled ? '신청한 상품이 다시 들어오면 알려 드려요' : '꺼져 있는 동안 들어온 상품은 알려 드리지 않아요'"
        :disabled="saving"
        @update:model-value="toggle"
      />
    </SectionCard>

    <BaseButton :loading="leaving" variant="outline" block :disabled="leaving" @click="logout">로그아웃</BaseButton>
    <BaseButton :loading="withdrawLoading" variant="ghost" size="md" block :disabled="leaving || withdrawLoading" @click="openWithdraw">회원 탈퇴</BaseButton>

    <template #footer><BottomTabBar /></template>

    <BottomSheet v-model:open="allergyOpen" :label="myAllergens?.length ? '알레르기 수정' : '알레르기 등록'">
      <SheetHeader>알레르기<template #description>AI 장보기가 고른 알레르기가 든 상품을 빼고 담아요.</template></SheetHeader>
      <AllergenPicker v-model="allergyPicked" :allergens="allergens" />
      <NoticeBanner v-if="allergyError" dot>{{ allergyError }}</NoticeBanner>
      <BaseButton :loading="allergySaving" block :disabled="allergySaving || !allergens.length" @click="saveAllergy">저장하기</BaseButton>
    </BottomSheet>

    <BottomSheet v-model:open="withdrawOpen" label="정말 탈퇴할까요?" :dismissible="!withdrawing">
      <StatusHero title="정말 탈퇴할까요?" icon="alert" tone="sale" :size="76">
        장바구니와 알림, 내 설정이 지워지고 되돌릴 수 없어요.<br />
        <template v-if="balance">남은 잔액 {{ won(balance) }}과 쿠폰은 다시 쓸 수 없어요.</template>
        <template v-else-if="balance === 0">받은 쿠폰은 다시 쓸 수 없어요.</template>
        <template v-else>남은 잔액과 쿠폰은 다시 쓸 수 없어요.</template>
      </StatusHero>
      <BaseButton :loading="withdrawing" variant="outline-danger" block :disabled="withdrawing" @click="withdraw">탈퇴하기</BaseButton>
      <BaseButton variant="ghost" size="md" block :disabled="withdrawing" @click="withdrawOpen = false">계속 이용할게요</BaseButton>
    </BottomSheet>
  </PageLayout>
</template>
