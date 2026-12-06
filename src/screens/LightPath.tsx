import { Link, useSearchParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Placeholder, Screen } from '../app/Screen'
import { db } from '../db/db'
import { STAGE_NAMES, type Stage } from '../domain/stages'
import { formatRef } from '../domain/verseText'

type View = 'path' | 'cards'

export function LightPath() {
  // 보기 종류는 URL 쿼리에 둔다 → 뒤로가기로 돌아와도 그대로.
  const [params, setParams] = useSearchParams()
  const view: View = params.get('view') === 'cards' ? 'cards' : 'path'
  const setView = (v: View) => setParams({ view: v }, { replace: true })

  const rows = useLiveQuery(async () => {
    const verses = await db.verses.orderBy('order').toArray()
    const progress = await db.progress.bulkGet(verses.map((v) => v.id))
    return verses.map((v, i) => ({ v, stage: (progress[i]?.stage ?? 1) as Stage }))
  }, [])

  return (
    <Screen title="빛의 길" right={<Link className="top-link" to="/add">구절 추가</Link>}>
      <div className="segment" role="group" aria-label="보기">
        <button aria-pressed={view === 'path'} onClick={() => setView('path')}>길</button>
        <button aria-pressed={view === 'cards'} onClick={() => setView('cards')}>카드</button>
      </div>
      <Placeholder>
        {view === 'path' ? '굽이진 길과 등불은 M6에서 그려요.' : '카드 보기(12개 묶음, 분류 칩)는 M6에서 만들어요.'} 그때까지는 아래 목록으로 구절 카드를 열어요.
      </Placeholder>
      <ul className="simple-list">
        {rows?.map(({ v, stage }) => (
          <li key={v.id}>
            <Link to={`/verse/${v.id}`}>
              <span>{formatRef(v)}</span>
              <span className="sub">{STAGE_NAMES[stage]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  )
}
