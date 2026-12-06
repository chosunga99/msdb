import { describe, expect, it } from 'vitest'
import {
  BOOKS, cleanText, coversVerse, findBook, formatRef, overlaps, parseVerseInput, splitByVerse, textWarnings,
} from './verseText'

describe('books', () => {
  it('66권, 성경 순서', () => {
    expect(BOOKS).toHaveLength(66)
    expect(BOOKS.map((b) => b.order)).toEqual(BOOKS.map((_, i) => i + 1))
    expect(findBook('시편')?.chapters).toBe(150)
  })
})

describe('parseVerseInput', () => {
  it.each([
    ['10', { start: 10 }],
    [' 1-3 ', { start: 1, end: 3 }],
    ['1–3', { start: 1, end: 3 }],
    ['1~3', { start: 1, end: 3 }],
    ['5-5', { start: 5 }],
  ])('%s', (input, out) => expect(parseVerseInput(input)).toEqual(out))
  it.each(['', '0', 'a', '3-1', '1-', '1,2'])('잘못된 입력 %s', (input) => expect(parseVerseInput(input)).toBeNull())
})

describe('formatRef', () => {
  it('한 절과 여러 절', () => {
    expect(formatRef({ book: '이사야', chapter: 41, verseStart: 10 })).toBe('이사야 41:10')
    expect(formatRef({ book: '시편', chapter: 23, verseStart: 1, verseEnd: 3 })).toBe('시편 23:1–3')
  })
})

describe('coversVerse / overlaps', () => {
  const r = { book: '에베소서', chapter: 2, verseStart: 8, verseEnd: 9 }
  it('범위 안의 절', () => {
    expect(coversVerse(r, '에베소서', 2, 8)).toBe(true)
    expect(coversVerse(r, '에베소서', 2, 9)).toBe(true)
    expect(coversVerse(r, '에베소서', 2, 10)).toBe(false)
    expect(coversVerse(r, '에베소서', 3, 8)).toBe(false)
  })
  it('겹침', () => {
    expect(overlaps(r, { book: '에베소서', chapter: 2, verseStart: 9 })).toBe(true)
    expect(overlaps(r, { book: '에베소서', chapter: 2, verseStart: 10, verseEnd: 12 })).toBe(false)
  })
})

describe('cleanText', () => {
  it('줄바꿈·공백 정리', () => {
    expect(cleanText('  하늘이  높고\n\n땅이 넓도다 ')).toBe('하늘이 높고 땅이 넓도다')
  })
  it('절 번호 제거', () => {
    expect(cleanText('1 하늘이 높고 2 땅이 넓도다')).toBe('하늘이 높고 땅이 넓도다')
    expect(cleanText('1. 하늘이 높고 (2) 땅이 넓도다')).toBe('하늘이 높고 땅이 넓도다')
    expect(cleanText('1하늘이 높고 2땅이 넓도다')).toBe('하늘이 높고 땅이 넓도다')
  })
  it('주소 표기 제거', () => {
    expect(cleanText('하늘이 높도다 (가나 3:4)')).toBe('하늘이 높도다')
    expect(cleanText('시 3:4 하늘이 높도다')).toBe('하늘이 높도다')
  })
})

describe('splitByVerse', () => {
  it('절 번호로 나누기', () => {
    expect(splitByVerse('1 하늘이 높고 2 땅이 넓고 3 바다가 깊도다', 1, 3)).toEqual([
      '하늘이 높고', '땅이 넓고', '바다가 깊도다',
    ])
  })
  it('중간 장에서 시작하는 번호', () => {
    expect(splitByVerse('8 하늘이 높고\n9 땅이 넓도다', 8, 9)).toEqual(['하늘이 높고', '땅이 넓도다'])
  })
  it('번호가 없으면 줄로 나누기', () => {
    expect(splitByVerse('하늘이 높고\n땅이 넓도다', 1, 2)).toEqual(['하늘이 높고', '땅이 넓도다'])
  })
  it('나눌 수 없으면 null', () => {
    expect(splitByVerse('하늘이 높고 땅이 넓도다', 1, 2)).toBeNull()
    expect(splitByVerse('하늘이 높고', 1, 1)).toBeNull()
  })
})

describe('textWarnings', () => {
  it('깨끗한 본문', () => expect(textWarnings('하늘이 높고 땅이 넓도다')).toEqual([]))
  it('숫자·영문·반복·짧음', () => {
    expect(textWarnings('하늘이 3 높고 땅이 넓도다')).toContain('digits')
    expect(textWarnings('하늘이 high 땅이 넓도다')).toContain('latin')
    expect(textWarnings('하늘이 높고 높고 넓도다')).toContain('repeat')
    expect(textWarnings('높도다')).toContain('short')
    expect(textWarnings('하늘이 ★ 높고 넓도다')).toContain('symbols')
  })
})
