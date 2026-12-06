import { describe, expect, it } from 'vitest'
import { STAGE_NAMES, MAX_STAGE_UP_PER_SESSION } from './stages'

describe('stages', () => {
  it('5단계 이름', () => {
    expect(Object.keys(STAGE_NAMES)).toHaveLength(5)
    expect(STAGE_NAMES[5]).toBe('환한 등불')
  })
  it('한 세션 한 단계 상수', () => {
    expect(MAX_STAGE_UP_PER_SESSION).toBe(1)
  })
})
