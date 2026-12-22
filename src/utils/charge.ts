/**
 * 충전 단위 (2026-12-22): 잔액 충전은 만원 단위로 한다.
 * 부족분만 딱 맞춰 채우면 잔액이 늘 0원이라 잔액 결제가 토스 바로 결제와 다를 게 없다 — 올려서 채우고 남은 돈을 잔액에 둔다.
 * 서버도 같은 규칙으로 거절한다 (ChargeStartRequest: 최소 10,000원 · 10,000원 단위).
 */
export const CHARGE_UNIT = 10000

/** 부족분을 채우려면 충전할 금액: 만원 단위로 올린다 (6,500원 → 10,000원, 13,500원 → 20,000원). 부족하지 않으면 0 */
export const chargeFor = (shortfall: number) => (shortfall > 0 ? Math.ceil(shortfall / CHARGE_UNIT) * CHARGE_UNIT : 0)
