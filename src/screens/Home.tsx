import { Link } from 'react-router-dom'
import { Placeholder, Screen } from '../app/Screen'

export function Home() {
  return (
    <Screen title="오늘의 등불" back={false}
      right={<Link className="icon-btn" to="/settings" aria-label="설정" style={{ textDecoration: 'none' }}>⚙︎</Link>}>
      <section className="card stack">
        <p style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>오늘 복습할 구절 0개</p>
        <p className="sub" style={{ margin: 0 }}>함께한 날 0일 · 이번 주 0 / 3일</p>
      </section>
      <Placeholder>약해진 등불(기름 채우기)은 M5에서 붙어요.</Placeholder>
      <div className="stack" style={{ marginTop: 'auto' }}>
        <Link className="btn btn-cta" to="/session">오늘의 등불 밝히기</Link>
        <div className="row">
          <Link className="btn" to="/path">내 구절 보기</Link>
          <Link className="btn" to="/add">구절 추가</Link>
        </div>
        <Link className="btn btn-text" to="/welcome">첫 실행 안내 보기</Link>
      </div>
    </Screen>
  )
}
