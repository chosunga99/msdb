import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, fromLocalDate, toLocalDate } from './date'

describe('date', () => {
  it('현지 날짜 문자열', () => {
    expect(toLocalDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
    expect(toLocalDate(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05')
  })
  it('날짜 더하기 (월·해 넘김)', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })
  it('날짜 차이', () => {
    expect(daysBetween('2026-12-01', '2026-12-31')).toBe(30)
    expect(daysBetween('2026-03-28', '2026-04-02')).toBe(5)
  })
  it('왕복', () => {
    expect(toLocalDate(fromLocalDate('2026-07-15'))).toBe('2026-07-15')
  })
})

import { dueLabel } from './date'
describe('dueLabel', () => {
  it.each([
    ['2026-12-05', '오늘'],
    ['2026-12-06', '오늘'],
    ['2026-12-07', '내일'],
    ['2026-12-08', '모레'],
    ['2026-12-20', '14일 뒤'],
  ])('%s → %s', (t, label) => expect(dueLabel(t, '2026-12-06')).toBe(label))
})
