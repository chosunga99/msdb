import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Screen } from '../app/Screen'
import { useDraft } from '../app/useDraft'
import { SplitEditor } from '../components/SplitEditor'
import { db } from '../db/db'
import { addVerses } from '../db/verses'
import { autoSplit, toParts, toWords } from '../domain/split'
import {
  BOOKS, cleanText, findBook, formatRef, overlaps, parseVerseInput, splitByVerse, textWarnings, WARNING_LABELS,
  type VerseRef,
} from '../domain/verseText'

type Draft = {
  book: string
  chapter: string
  verse: string
  verseEnd: string
  raw: string
  mode: 'each' | 'one' // 여러 절일 때: 절마다 따로 / 하나로
  manual: { text: string; splits: number[] }[] // 사용자가 고친 끊을 위치 (본문이 같을 때만 씀)
  checked: boolean
}

type Item = { ref: VerseRef; text: string; words: string[]; splits: number[] }

export function VerseAdd() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [d, setD, clearDraft] = useDraft<Draft>('add', () => ({
    book: params.get('book') ?? '',
    chapter: params.get('chapter') ?? '',
    verse: params.get('verse') ?? '',
    verseEnd: '',
    raw: '',
    mode: 'each',
    manual: [],
    checked: false,
  }))
  const [saving, setSaving] = useState(false)
  const patch = (p: Partial<Draft>) => setD((cur) => ({ ...cur, ...p }))

  // 주소 확인
  const book = findBook(d.book)
  const chapter = Number(d.chapter)
  const chapterOk = !!book && Number.isInteger(chapter) && chapter >= 1 && chapter <= book.chapters
  const verseRange = parseVerseInput(d.verseEnd.trim() ? `${d.verse}-${d.verseEnd}` : d.verse)
  const isRange = !!verseRange?.end
  const ref: VerseRef | null =
    book && chapterOk && verseRange
      ? { book: book.name, chapter, verseStart: verseRange.start, ...(verseRange.end ? { verseEnd: verseRange.end } : {}) }
      : null

  // 저장할 구절들
  const perVerse = isRange && verseRange ? splitByVerse(d.raw, verseRange.start, verseRange.end!) : null
  const items: Item[] = (() => {
    if (!ref) return []
    const texts: { ref: VerseRef; text: string }[] =
      isRange && d.mode === 'each'
        ? (perVerse ?? []).map((text, i) => ({ ref: { book: ref.book, chapter: ref.chapter, verseStart: ref.verseStart + i }, text }))
        : [{ ref, text: cleanText(d.raw) }]
    return texts
      .filter((t) => t.text.length > 0)
      .map((t, i) => {
        const words = toWords(t.text)
        const m = d.manual[i]
        return { ...t, words, splits: m && m.text === t.text ? m.splits : autoSplit(words) }
      })
  })()

  const setSplits = (i: number, splits: number[]) => {
    const manual = items.map((it, k) => (k === i ? { text: it.text, splits } : { text: it.text, splits: it.splits }))
    patch({ manual })
  }

  // 이미 등록한 구절과 겹치는지
  const registered = useLiveQuery(() => db.verses.toArray(), [], [])
  const dupes = items
    .map((it) => registered.find((v) => overlaps(v, it.ref)))
    .filter((v): v is NonNullable<typeof v> => !!v)

  const needSplitHelp = isRange && d.mode === 'each' && d.raw.trim() !== '' && !perVerse
  const canSave = !!ref && items.length > 0 && !needSplitHelp && dupes.length === 0 && d.checked && !saving

  const save = async () => {
    if (!canSave) return
    setSaving(true)
    const ids = await addVerses(items.map((it) => ({ ...it.ref, text: it.text, splits: it.splits })))
    clearDraft()
    navigate(`/verse/${ids[0]}`, { replace: true })
  }

  return (
    <Screen title="구절 등록" right={<Link className="top-link" to="/recommended">추천 구절</Link>}>
      <div className="field-row">
        <label className="field" style={{ flex: 1 }}>
          <span className="label">책</span>
          <select className="input" value={d.book} onChange={(e) => patch({ book: e.target.value })}>
            <option value="">책 고르기</option>
            {(['구약', '신약'] as const).map((t) => (
              <optgroup key={t} label={t}>
                {BOOKS.filter((b) => b.testament === t).map((b) => (
                  <option key={b.name} value={b.name}>{b.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      </div>
      <div className="field-row">
        <label className="field">
          <span className="label">장</span>
          <input className="input" inputMode="numeric" pattern="[0-9]*" value={d.chapter}
            onChange={(e) => patch({ chapter: e.target.value.replace(/\D/g, '') })} />
        </label>
        <label className="field">
          <span className="label">절</span>
          <input className="input" inputMode="numeric" pattern="[0-9]*" value={d.verse}
            onChange={(e) => patch({ verse: e.target.value.replace(/\D/g, '') })} />
        </label>
        <label className="field">
          <span className="label">끝 절 (여러 절일 때)</span>
          <input className="input" inputMode="numeric" pattern="[0-9]*" value={d.verseEnd}
            onChange={(e) => patch({ verseEnd: e.target.value.replace(/\D/g, '') })} />
        </label>
      </div>
      {book && d.chapter && !chapterOk && <p className="error">{book.name}은(는) {book.chapters}장까지 있어요.</p>}
      {d.verse && !verseRange && <p className="error">끝 절은 시작 절보다 커야 해요.</p>}

      <label className="field">
        <span className="label">본문 (개역개정에서 붙여 넣기)</span>
        <textarea className="input textarea" rows={5} value={d.raw}
          onChange={(e) => patch({ raw: e.target.value, checked: false })} />
      </label>

      {isRange && (
        <div className="card stack">
          <p className="card-title">여러 절을 어떻게 외울까요?</p>
          <div className="segment" role="group" aria-label="여러 절 나누기">
            <button type="button" aria-pressed={d.mode === 'each'} onClick={() => patch({ mode: 'each', manual: [] })}>
              절마다 따로 등불
            </button>
            <button type="button" aria-pressed={d.mode === 'one'} onClick={() => patch({ mode: 'one', manual: [] })}>
              하나로 외우기
            </button>
          </div>
          {needSplitHelp && (
            <p className="error">
              절을 나누지 못했어요. 각 절 앞에 절 번호가 있게 붙여 넣거나, 한 줄에 한 절씩 넣어 주세요.
            </p>
          )}
        </div>
      )}

      {items.map((it, i) => {
        const warnings = textWarnings(it.text)
        const parts = toParts(it.words, it.splits)
        return (
          <section key={i} className="card stack">
            <div className="card-head">
              <p className="card-title">{formatRef(it.ref)}</p>
              <span className="sub">개역개정</span>
            </div>
            <p className="sub" style={{ margin: 0 }}>
              나눠 말하기에 쓸 부분 · {parts.length}부분
            </p>
            <SplitEditor words={it.words} splits={it.splits} onChange={(s) => setSplits(i, s)} />
            <p className="hint">어절 사이를 눌러 끊을 위치를 더하거나 뺄 수 있어요.</p>
            {warnings.length > 0 && (
              <ul className="warnings">
                {warnings.map((w) => (
                  <li key={w}>{WARNING_LABELS[w]}</li>
                ))}
              </ul>
            )}
          </section>
        )
      })}

      {dupes.length > 0 && (
        <p className="error">
          이미 등록한 구절이에요:{' '}
          {dupes.map((v, i) => (
            <span key={v.id}>
              {i > 0 && ', '}
              <Link to={`/verse/${v.id}`}>{formatRef(v)}</Link>
            </span>
          ))}
        </p>
      )}

      {items.length > 0 && (
        <div className="stack">
          <p className="sub" style={{ margin: 0 }}>
            잘못 붙여 넣은 본문은 그대로 외워져요. 저장하기 전에 원문과 한 번 더 비교해 주세요.
          </p>
          <label className="check">
            <input type="checkbox" checked={d.checked} onChange={(e) => patch({ checked: e.target.checked })} />
            원문과 한 번 더 비교했어요
          </label>
        </div>
      )}

      <button className="btn btn-primary" style={{ marginTop: 'auto' }} disabled={!canSave} onClick={save}>
        {items.length > 1 ? `${items.length}구절 저장하고 불 붙이기` : '저장하고 불 붙이기'}
      </button>
    </Screen>
  )
}
