import { Link, useSearchParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import recommended from '../data/recommended.json'
import { Screen } from '../app/Screen'
import { db } from '../db/db'
import { coversVerse } from '../domain/verseText'

type Group = { group: number; title: string; verses: { book: string; chapter: number; verse: number }[] }
const GROUPS = recommended as Group[]
const TOTAL = GROUPS.reduce((n, g) => n + g.verses.length, 0)

export function Recommended() {
  // 펼친 묶음은 URL 쿼리에 둔다 → 등록 화면에 다녀와도 그대로.
  const [params, setParams] = useSearchParams()
  const open = params.has('open') ? Number(params.get('open')) : 0
  const toggle = (i: number) => setParams({ open: String(open === i ? -1 : i) }, { replace: true })

  const mine = useLiveQuery(() => db.verses.toArray(), [], [])
  const isDone = (v: Group['verses'][number]) => mine.some((m) => coversVerse(m, v.book, v.chapter, v.verse))

  return (
    <Screen title="추천 구절" right={<span className="top-note">{TOTAL}구절 · 다섯 묶음</span>}>
      <p className="sub" style={{ margin: 0 }}>
        한 묶음이 빛의 길 하나예요. 구절을 누르면 주소가 채워진 등록 화면으로 가고, 본문은 개역개정에서 붙여 넣어요.
      </p>
      {GROUPS.map((g, i) => {
        const done = g.verses.filter(isDone).length
        const full = done === g.verses.length
        const isOpen = open === i
        return (
          <section key={g.group} className="card group">
            <button className="group-head" aria-expanded={isOpen} onClick={() => toggle(i)}>
              <span className="group-no">{g.group}</span>
              <span className="group-info">
                <span className="group-title">{g.title}</span>
                <span className="group-progress">
                  <span className="bar"><span className={full ? 'full' : ''} style={{ width: `${(done / g.verses.length) * 100}%` }} /></span>
                  <span className={full ? 'count full' : 'count'}>
                    {full ? `${g.verses.length}구절 모두 등록됨` : `${done} / ${g.verses.length} 등록됨`}
                  </span>
                </span>
              </span>
              <svg className={`chev${isOpen ? ' open' : ''}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            {isOpen && (
              <ul className="group-list">
                {g.verses.map((v) => {
                  const name = `${v.book} ${v.chapter}:${v.verse}`
                  return (
                    <li key={name}>
                      {isDone(v) ? (
                        <span className="rec-row done" aria-disabled="true">
                          <span>{name}</span>
                          <span className="rec-badge done">✓ 등록됨</span>
                        </span>
                      ) : (
                        <Link className="rec-row" to={`/add?book=${encodeURIComponent(v.book)}&chapter=${v.chapter}&verse=${v.verse}`}>
                          <span>{name}</span>
                          <span className="rec-badge">등록하기</span>
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        )
      })}
    </Screen>
  )
}
