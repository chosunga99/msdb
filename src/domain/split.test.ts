import { describe, expect, it } from 'vitest'
import { autoSplit, breakKindAfter, toggleSplit, toParts, toWords, MAX_PART_WORDS } from './split'

// 성경 본문은 넣지 않는다. 어미 모양만 흉내 낸 가짜 문장을 쓴다.
const partsOf = (text: string) => {
  const w = toWords(text)
  return toParts(w, autoSplit(w)).map((p) => p.join(' '))
}

describe('breakKindAfter', () => {
  it.each([
    ['짓는도다', 'strong'],
    ['가리라', 'strong'],
    ['것이니라', 'strong'],
    ['사람이라', 'strong'],
    ['사과라', 'strong'], // 명사 + 라
    ['걸으며', 'strong'],
    ['보았으니', 'strong'],
    ['노래하나니', 'strong'],
    ['떠나매', 'strong'],
    ['오사', 'strong'],
    ['말하되', 'strong'],
    ['바구니,', 'strong'], // 쉼표
    ['길.', 'strong'],
    ['걷고', 'weak'],
    ['서두르지말라', 'weak'],
    ['말라', 'weak'],
    ['나무를', 'none'],
    ['바다', 'none'],
    ['날마다', 'none'],
    ['산보다', 'none'],
    ['열매', 'none'],
    ['감사', 'none'],
    ['아니', 'none'],
    ['나라', 'none'],
  ])('%s → %s', (word, kind) => {
    expect(breakKindAfter(word)).toBe(kind)
  })
})

describe('autoSplit', () => {
  it('빈 문장과 한 어절', () => {
    expect(autoSplit([])).toEqual([])
    expect(autoSplit(['하나'])).toEqual([])
  })

  it('강한 끊김으로 먼저 나눈다', () => {
    expect(partsOf('작은 새가 아침에 노래하며 큰 나무가 바람에 춤추니 우리는 길을 걷는도다')).toEqual([
      '작은 새가 아침에 노래하며',
      '큰 나무가 바람에 춤추니',
      '우리는 길을 걷는도다',
    ])
  })

  it('짧아도 완결 문장은 따로 둔다 (두 어절)', () => {
    expect(partsOf('나는 빵도 굽고 국도 끓이며 나는 밥도 짓고 떡도 찌나니 나는 요리사라 이 모든 음식을 만드는 자니라 하였느니라')).toEqual([
      '나는 빵도 굽고 국도 끓이며',
      '나는 밥도 짓고 떡도 찌나니',
      '나는 요리사라',
      '이 모든 음식을 만드는 자니라 하였느니라',
    ])
  })

  it('한 어절짜리 부분은 만들지 않는다', () => {
    const w = toWords('오늘은 맑은 하늘 아래 함께 걷는 날이라 좋도다')
    expect(toParts(w, autoSplit(w)).every((p) => p.length >= 2)).toBe(true)
  })

  it('부분이 다섯을 넘으면 고르게 합친다', () => {
    const parts = partsOf(
      '서두르지 말라 내가 너와 함께 감이라 걱정하지 말라 나는 네 친구가 됨이라 내가 너를 도와 주리라 내가 너를 즐겁게 하리라 정말로 너를 도와 주리라 정말로 나의 따뜻한 오른 손으로 너를 잡으리라',
    )
    expect(parts).toEqual([
      '서두르지 말라 내가 너와 함께 감이라',
      '걱정하지 말라 나는 네 친구가 됨이라',
      '내가 너를 도와 주리라 내가 너를 즐겁게 하리라',
      '정말로 너를 도와 주리라',
      '정말로 나의 따뜻한 오른 손으로 너를 잡으리라',
    ])
  })

  it('8어절을 넘는 부분은 약한 끊김으로 더 나눈다', () => {
    const parts = partsOf('아이들이 마당에서 공을 차고 강아지가 그 옆에서 꼬리를 흔들고 할머니는 마루에서 웃으시도다')
    expect(parts.length).toBeGreaterThanOrEqual(2)
    expect(parts.every((p) => toWords(p).length <= MAX_PART_WORDS)).toBe(true)
  })

  it('끊을 곳이 전혀 없어도 2~5부분, 8어절 이하로 나눈다', () => {
    const w = toWords('가 나 다라 마 바 사아 자 차 카 타 파 하 거 너 더 러')
    const parts = toParts(w, autoSplit(w))
    expect(parts.length).toBeGreaterThanOrEqual(2)
    expect(parts.length).toBeLessThanOrEqual(5)
    expect(parts.every((p) => p.length <= MAX_PART_WORDS)).toBe(true)
  })

  it('splits는 오름차순이고 범위 안', () => {
    const w = toWords('하늘이 높으며 땅이 넓으니 바다가 깊도다 산이 크고 들이 푸르도다')
    const s = autoSplit(w)
    expect([...s].sort((a, b) => a - b)).toEqual(s)
    expect(s.every((i) => i > 0 && i < w.length)).toBe(true)
  })
})

describe('toggleSplit', () => {
  it('더하고 빼기', () => {
    expect(toggleSplit([3], 5, 10)).toEqual([3, 5])
    expect(toggleSplit([3, 5], 3, 10)).toEqual([5])
    expect(toggleSplit([1], 2, 10)).toEqual([1, 2])
  })
  it('양 끝은 무시', () => {
    expect(toggleSplit([2], 0, 5)).toEqual([2])
    expect(toggleSplit([2], 5, 5)).toEqual([2])
  })
})
