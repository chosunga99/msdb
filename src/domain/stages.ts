/** 암기 5단계 이름. 등불 단계와 화면 문구에서 함께 쓴다. */
export const STAGE_NAMES = {
  1: '불 붙이기',
  2: '불씨',
  3: '작은 불꽃',
  4: '큰 불꽃',
  5: '환한 등불',
} as const

export type Stage = keyof typeof STAGE_NAMES

/** 1차 버전 임시 규칙: 한 세션에 한 구절은 한 단계까지만 오른다. */
export const MAX_STAGE_UP_PER_SESSION = 1
