import { db, type Verse } from './db'
import { today } from '../domain/date'
import { overlaps, type VerseRef } from '../domain/verseText'

export type NewVerse = VerseRef & { text: string; splits: number[] }

/** 이미 등록한 구절 중 겹치는 것 */
export async function findOverlapping(ref: VerseRef): Promise<Verse | undefined> {
  const same = await db.verses.where('[book+chapter]').equals([ref.book, ref.chapter]).toArray()
  return same.find((v) => overlaps(v, ref))
}

/** 구절 여러 개를 등록 순서대로 저장하고 1단계(불 붙이기) 진행 기록을 만든다. 새 id 목록을 돌려준다. */
export async function addVerses(items: NewVerse[]): Promise<number[]> {
  return db.transaction('rw', db.verses, db.progress, async () => {
    const last = await db.verses.orderBy('order').last()
    let order = (last?.order ?? 0) + 1
    const ids: number[] = []
    for (const it of items) {
      const id = await db.verses.add({
        book: it.book,
        chapter: it.chapter,
        verseStart: it.verseStart,
        ...(it.verseEnd ? { verseEnd: it.verseEnd } : {}),
        text: it.text,
        splits: it.splits,
        createdAt: Date.now(),
        order: order++,
      } as Verse)
      await db.progress.add({ verseId: id, stage: 1, completed: false, nextReview: today(), streak: 0 })
      ids.push(id)
    }
    return ids
  })
}

export async function updateSplits(id: number, splits: number[]) {
  await db.verses.update(id, { splits })
}

export async function deleteVerse(id: number) {
  await db.transaction('rw', db.verses, db.progress, async () => {
    await db.verses.delete(id)
    await db.progress.delete(id)
  })
}
