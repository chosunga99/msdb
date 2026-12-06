/** 구절 주소와 붙여 넣은 본문 다루기 (순수 함수) */
import books from '../data/books.json'

export type Book = { order: number; name: string; testament: '구약' | '신약'; chapters: number }
export const BOOKS = books as Book[]

export function findBook(name: string): Book | undefined {
  return BOOKS.find((b) => b.name === name)
}

export type VerseRef = { book: string; chapter: number; verseStart: number; verseEnd?: number }

/** "10", "1-3", "1–3", "1~3" → { start, end? } */
export function parseVerseInput(input: string): { start: number; end?: number } | null {
  const m = input.trim().match(/^(\d{1,3})\s*(?:[-–~]\s*(\d{1,3}))?$/)
  if (!m) return null
  const start = Number(m[1])
  const end = m[2] ? Number(m[2]) : undefined
  if (start < 1) return null
  if (end !== undefined) {
    if (end < start) return null
    if (end === start) return { start }
  }
  return end === undefined ? { start } : { start, end }
}

/** 개역개정 표기: "이사야 41:10", 여러 절은 "시편 23:1–3" */
export function formatRef(r: VerseRef): string {
  const v = r.verseEnd && r.verseEnd !== r.verseStart ? `${r.verseStart}–${r.verseEnd}` : `${r.verseStart}`
  return `${r.book} ${r.chapter}:${v}`
}

/** 이 구절 범위가 특정 절(book chapter:verse)을 포함하는지 */
export function coversVerse(r: VerseRef, book: string, chapter: number, verse: number): boolean {
  if (r.book !== book || r.chapter !== chapter) return false
  const end = r.verseEnd ?? r.verseStart
  return verse >= r.verseStart && verse <= end
}

/** 두 범위가 겹치는지 (같은 구절을 두 번 넣지 않게) */
export function overlaps(a: VerseRef, b: VerseRef): boolean {
  if (a.book !== b.book || a.chapter !== b.chapter) return false
  return a.verseStart <= (b.verseEnd ?? b.verseStart) && b.verseStart <= (a.verseEnd ?? a.verseStart)
}

/**
 * 붙여 넣은 본문 정리: 줄바꿈·연속 공백을 한 칸으로, 앞뒤 공백 제거,
 * 절 번호("1", "1.", "(1)", 본문에 붙은 "1여호와는")와 "창 1:1" 같은 주소 표기 제거.
 */
export function cleanText(raw: string): string {
  return raw
    .replace(/\u00a0/g, ' ')
    .replace(/[가-힣]{1,4}\s?\d{1,3}:\d{1,3}(?:[-–~]\d{1,3})?/g, ' ') // 주소 표기
    .replace(/(^|\s)[([]?\d{1,3}[)\].:]?(?=\s|[가-힣"'“‘「『(]|$)/g, '$1') // 절 번호
    .replace(/[([]\s*[)\]]/g, ' ') // 비게 된 괄호
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * 여러 절을 붙여 넣었을 때 절마다 나누기.
 * 1) 본문 안의 절 번호가 start..end 순서로 모두 있으면 그 번호로 나눈다.
 * 2) 아니면 줄 수가 절 수와 같을 때 줄로 나눈다.
 * 나눌 수 없으면 null.
 */
export function splitByVerse(raw: string, start: number, end: number): string[] | null {
  const count = end - start + 1
  if (count < 2) return null

  // 1) 절 번호로 나누기
  const re = /(^|\s)[([]?(\d{1,3})[)\].:]?(?=\s|[가-힣"'“‘「『(])/g
  const marks: { num: number; at: number; textFrom: number }[] = []
  let m: RegExpExecArray | null
  while ((m = re.exec(raw))) {
    marks.push({ num: Number(m[2]), at: m.index + m[1].length, textFrom: m.index + m[0].length })
  }
  const seq: typeof marks = []
  let want = start
  for (const mk of marks) {
    if (mk.num === want) {
      seq.push(mk)
      want++
      if (want > end) break
    }
  }
  if (seq.length === count) {
    const parts = seq.map((mk, i) => cleanText(raw.slice(mk.textFrom, i + 1 < seq.length ? seq[i + 1].at : undefined)))
    if (parts.every((p) => p.length > 0)) return parts
  }

  // 2) 줄로 나누기
  const lines = raw.split(/\r?\n/).map(cleanText).filter((l) => l.length > 0)
  if (lines.length === count) return lines

  return null
}

export type TextWarning = 'digits' | 'latin' | 'symbols' | 'repeat' | 'short'

export const WARNING_LABELS: Record<TextWarning, string> = {
  digits: '숫자가 들어 있어요. 절 번호가 남아 있는지 확인해 주세요.',
  latin: '영문 글자가 들어 있어요.',
  symbols: '보기 드문 기호가 들어 있어요.',
  repeat: '같은 어절이 두 번 이어져 있어요. 원문도 그런지 확인해 주세요.',
  short: '본문이 아주 짧아요. 빠진 부분이 없는지 확인해 주세요.',
}

/** 오타 확인 화면에서 보여 줄 주의 사항 (정리된 본문 기준) */
export function textWarnings(text: string): TextWarning[] {
  const w: TextWarning[] = []
  if (/\d/.test(text)) w.push('digits')
  if (/[A-Za-z]/.test(text)) w.push('latin')
  if (/[^가-힣ㄱ-ㅎㅏ-ㅣ\s,.;:?!'"“”‘’「」『』()\-–·…]/.test(text.replace(/[A-Za-z\d]/g, ''))) w.push('symbols')
  const words = text.split(/\s+/)
  if (words.some((x, i) => i > 0 && x === words[i - 1])) w.push('repeat')
  if (text.length > 0 && words.length < 3) w.push('short')
  return w
}
