/** 숫자 → "1,000원" */
export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`

/** 쿠폰 조건처럼 좁은 자리에 쓰는 금액. 만 원 단위로 떨어지면 "1만원", 아니면 "15,000원" */
export const wonShort = (n: number) => (n >= 10_000 && n % 10_000 === 0 ? `${n / 10_000}만원` : won(n))

/**
 * 서버 시각은 시간대 표시가 없는 한국 시간("2026-12-22T12:00:01")이다.
 * new Date()로 바꾸면 기기 시간대에 따라 날짜가 달라져서 문자열에서 바로 꺼낸다.
 */
export const kstMonthDay = (kst: string) => {
  const [, month, day] = kst.slice(0, 10).split('-').map(Number)
  return { month: month!, day: day! }
}

/** 서버의 한국 시간 문자열에서 시(0~23) */
export const kstHour = (kst: string) => Number(kst.slice(11, 13))

/** 서버의 한국 시간 문자열 → "12월 15일 23:50" */
export const kstDateTime = (kst: string) => {
  const { month, day } = kstMonthDay(kst)
  return `${month}월 ${day}일 ${kst.slice(11, 16)}`
}

/** 지금부터 N초 뒤의 ISO 시각. 서버가 준 "남은 초"로 계산하므로 기기 시계가 틀려도 카운트다운이 맞다 */
export const secondsFromNow = (seconds: number) => new Date(Date.now() + seconds * 1000).toISOString()
