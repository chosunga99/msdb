import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { AppDB } from './db'
import { BackupError, exportBackup, parseBackup, restoreBackup } from './backup'

const sample = async (db: AppDB) => {
  await db.verses.add({ book: '시편', chapter: 1, verseStart: 1, text: '가짜 본문 하나 둘', splits: [2], createdAt: 1, order: 1 } as never)
  await db.progress.add({ verseId: 1, stage: 3, completed: false, nextReview: '2026-12-10', streak: 0 })
  await db.dayLogs.add({ date: '2026-12-06', reviewedCount: 4 })
  await db.settings.put({ id: 'app', fontSize: 'large', weeklyGoal: 4, sessionLength: 7, newPerDay: 1, disabledMethods: [], seenPathHint: true })
}

describe('backup', () => {
  it('내보내기 → 지우기 → 가져오기 하면 그대로 돌아온다', async () => {
    const a = new AppDB('t1')
    await sample(a)
    const file = await exportBackup(a)
    const text = JSON.stringify(file)

    const b = new AppDB('t2')
    await b.verses.add({ book: '잠언', chapter: 3, verseStart: 5, text: '지워질 것', splits: [], createdAt: 2, order: 1 } as never)
    await restoreBackup(parseBackup(text), b)

    expect(await b.verses.toArray()).toEqual(file.verses)
    expect(await b.progress.toArray()).toEqual(file.progress)
    expect(await b.dayLogs.toArray()).toEqual(file.dayLogs)
    expect(await b.settings.toArray()).toEqual(file.settings)
    expect(file.version).toBe(1)
  })

  it('잘못된 파일은 거절한다', () => {
    expect(() => parseBackup('not json')).toThrow(BackupError)
    expect(() => parseBackup('{"app":"other"}')).toThrow(BackupError)
    expect(() => parseBackup('{"app":"malsseum-deungbul","version":99,"verses":[],"progress":[],"dayLogs":[],"settings":[]}')).toThrow(BackupError)
    expect(() => parseBackup('{"app":"malsseum-deungbul","version":1,"verses":[{"id":1}],"progress":[],"dayLogs":[],"settings":[]}')).toThrow(BackupError)
  })
})
