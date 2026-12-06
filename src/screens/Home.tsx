import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Placeholder, Screen } from '../app/Screen'
import { db } from '../db/db'
import { Welcome } from './Welcome'

export function Home() {
  const count = useLiveQuery(() => db.verses.count(), [])
  if (count === undefined) return null // 불러오는 중
  if (count === 0) return <Welcome asHome />

  return (
    <Screen title="오늘의 등불" back={false}
      right={<Link className="icon-btn" to="/settings" aria-label="설정" style={{ textDecoration: 'none' }}>⚙︎</Link>}>
      <section className="card stack">
        <p style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>내 구절 {count}개</p>
        <p className="sub" style={{ margin: 0 }}>오늘 복습 수, 함께한 날, 이번 주 목표는 M5에서 붙어요.</p>
      </section>
      <Placeholder>약해진 등불(기름 채우기)은 M5에서 붙어요.</Placeholder>
      <div className="stack" style={{ marginTop: 'auto' }}>
        <Link className="btn btn-cta" to="/session">오늘의 등불 밝히기</Link>
        <div className="row">
          <Link className="btn" to="/path">내 구절 보기</Link>
          <Link className="btn" to="/add">구절 추가</Link>
        </div>
      </div>
    </Screen>
  )
}
