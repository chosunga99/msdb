/**
 * 실제 본문으로 자동 분할을 확인하는 로컬 전용 테스트.
 * 저장소에는 본문을 넣지 않는다. 확인하려면 저장소 밖(또는 .gitignore된 local/)에
 * 아래 모양의 JSON을 만들고 MSDB_LOCAL_VERSES 환경 변수로 경로를 알려 준다.
 *   [{ "ref": "사 45:7", "text": "…", "parts": 4 }]
 * 파일이 없으면 건너뛴다.
 */
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { autoSplit, toParts, toWords } from './split'

const path = process.env.MSDB_LOCAL_VERSES ?? 'local/verses.json'
const cases: { ref: string; text: string; parts: number; expect?: string[] }[] = existsSync(path)
  ? JSON.parse(readFileSync(path, 'utf8'))
  : []

describe.skipIf(cases.length === 0)('실제 본문 분할 (로컬)', () => {
  it.each(cases)('$ref', ({ text, parts, expect: exp }) => {
    const w = toWords(text)
    const got = toParts(w, autoSplit(w)).map((p) => p.join(' '))
    console.log(got.join(' / '))
    expect(got).toHaveLength(parts)
    if (exp) expect(got).toEqual(exp)
  })
})
