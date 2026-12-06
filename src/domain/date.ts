/** 날짜는 기기 현지 날짜 기준 'YYYY-MM-DD' 문자열로 다룬다(시간대 버그 방지). */
export type LocalDate = string

export function toLocalDate(d: Date): LocalDate {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function today(): LocalDate {
  return toLocalDate(new Date())
}

/** 'YYYY-MM-DD'를 현지 자정 Date로 */
export function fromLocalDate(s: LocalDate): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(s: LocalDate, days: number): LocalDate {
  const d = fromLocalDate(s)
  d.setDate(d.getDate() + days)
  return toLocalDate(d)
}

/** b - a (일) */
export function daysBetween(a: LocalDate, b: LocalDate): number {
  return Math.round((fromLocalDate(b).getTime() - fromLocalDate(a).getTime()) / 86400000)
}

/** 다음 복습일 표시: 오늘 / 내일 / 모레 / n일 뒤 (지난 날은 '오늘'로 — 등불은 꺼지지 않고 약해질 뿐) */
export function dueLabel(target: LocalDate, now: LocalDate): string {
  const d = daysBetween(now, target)
  if (d <= 0) return '오늘'
  if (d === 1) return '내일'
  if (d === 2) return '모레'
  return `${d}일 뒤`
}
