import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { db } from './db'
import { addVerses, deleteVerse, findOverlapping } from './verses'

describe('verses', () => {
  it('등록 순서와 1단계 진행 기록', async () => {
    const ids = await addVerses([
      { book: '시편', chapter: 1, verseStart: 1, text: '가짜 하나', splits: [] },
      { book: '시편', chapter: 1, verseStart: 2, text: '가짜 둘', splits: [] },
    ])
    const vs = await db.verses.bulkGet(ids)
    expect(vs.map((v) => v!.order)).toEqual([1, 2])
    const p = await db.progress.get(ids[0])
    expect(p?.stage).toBe(1)
    expect(p?.completed).toBe(false)

    expect(await findOverlapping({ book: '시편', chapter: 1, verseStart: 1, verseEnd: 3 })).toBeDefined()
    expect(await findOverlapping({ book: '시편', chapter: 2, verseStart: 1 })).toBeUndefined()

    await deleteVerse(ids[0])
    expect(await db.verses.get(ids[0])).toBeUndefined()
    expect(await db.progress.get(ids[0])).toBeUndefined()
    const [next] = await addVerses([{ book: '시편', chapter: 1, verseStart: 3, text: '가짜 셋', splits: [] }])
    expect((await db.verses.get(next))!.order).toBe(3)
  })
})
