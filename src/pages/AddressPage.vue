<script setup lang="ts">
/**
 * 11 배송지 선택 (회원 담당 API · 프론트는 나) — 주문서의 "변경"에서 들어온다.
 * API
 * - GET /users/me/addresses (회원)
 * - 이 주소로 받을게요 → PUT /api/orders/{orderId}/address {addressId} (주문, 나)
 *   서버가 배송비를 다시 계산해서 돌려주고, 주문서로 돌아간다.
 */
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageLayout from '@/components/layout/PageLayout.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import BottomCTA from '@/components/layout/BottomCTA.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import AddressOption from '@/components/composite/AddressOption.vue'
import { addresses } from '@/mocks/data'

const route = useRoute()
const router = useRouter()
/** 어느 주문서에서 왔는지 (?orderId=) */
const orderId = Number(route.query.orderId ?? 48213)
const back = `/orders/${orderId}/checkout`
const selected = ref(addresses.find((a) => a.isDefault)?.id)

const confirm = async () => {
  // TODO: await api.put(API.orders.address(orderId), { addressId: selected.value })
  router.push(back)
}
</script>

<template>
  <PageLayout>
    <template #header><AppHeader title="배송지 선택" :back-to="back" /></template>

    <fieldset class="address__list">
      <legend class="sr-only">배송지</legend>
      <AddressOption v-for="a in addresses" :key="a.id" v-model="selected" :address="a" name="address" />
    </fieldset>

    <button type="button" class="address__add">+ 새 배송지 추가</button>

    <template #footer>
      <BottomCTA><BaseButton block @click="confirm">이 주소로 받을게요</BaseButton></BottomCTA>
    </template>
  </PageLayout>
</template>

<style scoped>
.address__list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  border: 0;
}

.address__add {
  height: var(--size-btn-lg);
  border: 2px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);
  background: transparent;
  font-weight: var(--weight-heavy);
  cursor: pointer;
}
</style>
