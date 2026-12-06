/**
 * 자동 분할 — 3단계(나눠 말하기)에 쓸 끊을 위치를 정한다.
 *
 * splits는 "새 부분이 시작되는 어절 인덱스" 목록이다(0은 넣지 않음, 오름차순).
 * 예: 어절 10개, splits [4, 7] → [0..3] [4..6] [7..9] 세 부분.
 *
 * 규칙(설계 문서 "자동 분할 규칙"):
 * - 강한 끊김: 구절 중간의 서술 종결(-이라, -리라, -니라, -다 …), 연결어미 -며 -니 -나니 -매 -사 -되, 쉼표·마침표
 * - 약한 끊김: -고, 명령형 "말라"
 * - 부분 길이 8어절 이하, 부분 수 2~5개. 짧아도 완결된 문장은 허용
 * - 강한 끊김으로 먼저 나누고, 8어절을 넘는 부분만 약한 끊김으로 더 나눔. 후보가 많으면 부분 길이가 고르게
 *
 * 구현: 모든 끊을 위치 조합을 동적 계획법으로 비교해 비용이 가장 작은 것을 고른다.
 * 규칙 위반은 아주 큰 비용으로 두어, 어떤 본문이 와도 답이 나오게 한다.
 */

export const MAX_PART_WORDS = 8
export const MIN_PARTS = 2
export const MAX_PARTS = 5

export type BreakKind = 'strong' | 'weak' | 'none'

const COST = {
  skipStrong: 50, // 강한 끊김을 쓰지 않음
  parallelBonus: 5, // 대구로 묶을 때 덜어 주는 비용
  useWeak: 100, // 약한 끊김을 씀 (8어절을 넘을 때만 쓰이도록 크게)
  useNone: 1000, // 후보가 아닌 곳에서 끊음 (다른 방법이 없을 때만)
  oneWordPart: 5000, // 한 어절짜리 부분
  perOverflowWord: 10000, // 8어절을 넘는 어절 하나마다
  partCount: 100000, // 부분 수가 2~5를 벗어남
}

/** 어절 나누기: 공백 기준 */
export function toWords(text: string): string[] {
  const t = text.trim()
  return t ? t.split(/\s+/) : []
}

const TRAILING_PUNCT = /[,.;:?!，。、]$/
const NON_HANGUL_TAIL = /[^가-힣]+$/

/** "-다"로 끝나도 서술 종결이 아닌 말 */
const DA_EXCEPT_WORDS = new Set(['다', '바다', '모다'])
const DA_EXCEPT_SUFFIX = ['보다', '마다']
/** "-라"로 끝나도 끊지 않는 말 */
const RA_EXCEPT_WORDS = new Set(['나라', '따라'])
/** 연결어미와 모양이 같은 명사 등 */
const CONNECTIVE_EXCEPT = new Set([
  '니', '아니', '어머니', '언니',
  '매', '열매',
  '사', '감사', '천사', '제사', '사사', '의사', '변호사',
  '되',
  '며',
])
const STRONG_CONNECTIVES = ['나니', '며', '니', '매', '사', '되']

/** 어절 뒤에서 끊을 수 있는지(강한/약한/아님) */
export function breakKindAfter(word: string): BreakKind {
  if (TRAILING_PUNCT.test(word)) return 'strong'
  const core = word.replace(NON_HANGUL_TAIL, '')
  if (!core) return 'none'

  // 약한 끊김: 명령형 "말라"는 "-라"보다 먼저 본다.
  if (core.endsWith('말라')) return 'weak'

  // 서술 종결: -이라 -리라 -니라 -(이)라 -다
  if (core.endsWith('라') && core.length >= 2 && !RA_EXCEPT_WORDS.has(core)) return 'strong'
  if (
    core.endsWith('다') &&
    !DA_EXCEPT_WORDS.has(core) &&
    !DA_EXCEPT_SUFFIX.some((s) => core.endsWith(s))
  ) {
    return 'strong'
  }

  // 연결어미
  if (!CONNECTIVE_EXCEPT.has(core) && STRONG_CONNECTIVES.some((s) => core.endsWith(s))) {
    return 'strong'
  }

  // 약한 끊김: -고
  if (core.endsWith('고') && core.length >= 2) return 'weak'

  return 'none'
}

/**
 * 끊을 위치 자동 계산.
 * @returns 새 부분이 시작되는 어절 인덱스 (오름차순)
 */
export function autoSplit(words: string[]): number[] {
  const n = words.length
  if (n <= 1) return []

  // kinds[i] = i번째 어절 앞(= i-1번째 어절 뒤)에서 끊을 때의 종류, i = 1..n-1
  const kinds: BreakKind[] = new Array(n).fill('none')
  for (let i = 1; i < n; i++) kinds[i] = breakKindAfter(words[i - 1])

  const partCost = (j: number, i: number) => {
    const len = i - j
    let c = len * len // 길이가 고를수록 작아짐
    if (len > MAX_PART_WORDS) c += (len - MAX_PART_WORDS) * COST.perOverflowWord
    if (len === 1) c += COST.oneWordPart
    // 이 부분 안에서 쓰지 않은 강한 끊김.
    // 같은 말로 시작하는 대구("내가 너를 … 내가 너를 …")는 한 부분으로 묶는 편이 자연스러워 조금 덜 친다.
    for (let s = j + 1; s < i; s++) {
      if (kinds[s] !== 'strong') continue
      c += words[s] === words[j] ? COST.skipStrong - COST.parallelBonus : COST.skipStrong
    }
    // 이 부분을 끝내는 끊김의 비용
    if (i < n) {
      if (kinds[i] === 'weak') c += COST.useWeak
      else if (kinds[i] === 'none') c += COST.useNone
    }
    return c
  }

  const maxK = Math.min(n, Math.max(MAX_PARTS, Math.ceil(n / MAX_PART_WORDS)) + 1)
  // dp[k][i] = 어절 [0, i)를 k부분으로 나눈 최소 비용
  const INF = Number.POSITIVE_INFINITY
  const dp: number[][] = Array.from({ length: maxK + 1 }, () => new Array(n + 1).fill(INF))
  const from: number[][] = Array.from({ length: maxK + 1 }, () => new Array(n + 1).fill(-1))
  dp[0][0] = 0
  for (let k = 1; k <= maxK; k++) {
    for (let i = 1; i <= n; i++) {
      for (let j = k - 1; j < i; j++) {
        if (dp[k - 1][j] === INF) continue
        const c = dp[k - 1][j] + partCost(j, i)
        if (c < dp[k][i]) {
          dp[k][i] = c
          from[k][i] = j
        }
      }
    }
  }

  let bestK = 1
  let best = INF
  for (let k = 1; k <= maxK; k++) {
    const penalty = k < MIN_PARTS || k > MAX_PARTS ? COST.partCount : 0
    const c = dp[k][n] + penalty
    if (c < best) {
      best = c
      bestK = k
    }
  }

  const splits: number[] = []
  let i = n
  for (let k = bestK; k > 1; k--) {
    const j = from[k][i]
    splits.push(j)
    i = j
  }
  return splits.reverse()
}

/** 어절과 끊을 위치로 부분 나누기 */
export function toParts(words: string[], splits: number[]): string[][] {
  const bounds = [0, ...splits.filter((s) => s > 0 && s < words.length), words.length]
  const parts: string[][] = []
  for (let p = 0; p < bounds.length - 1; p++) parts.push(words.slice(bounds[p], bounds[p + 1]))
  return parts.filter((p) => p.length > 0)
}

/** 끊을 위치 하나를 더하거나 뺀다(어절 사이를 눌렀을 때) */
export function toggleSplit(splits: number[], index: number, wordCount: number): number[] {
  if (index <= 0 || index >= wordCount) return splits
  return splits.includes(index)
    ? splits.filter((s) => s !== index)
    : [...splits, index].sort((a, b) => a - b)
}
