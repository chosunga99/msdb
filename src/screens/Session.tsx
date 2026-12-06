import { Link, useNavigate } from 'react-router-dom'
import { Placeholder, Screen } from '../app/Screen'

export function Session() {
  const navigate = useNavigate()
  return (
    <Screen title="학습 세션" back={false}
      right={<button className="btn btn-text" onClick={() => navigate('/', { replace: true })}>그만하기</button>}>
      <p className="sub" style={{ margin: 0 }}>1 / 7</p>
      <Placeholder>주소 · 단계 · 단계별 화면 · 마이크는 M3~M4에서 붙어요.</Placeholder>
      <div className="stack" style={{ marginTop: 'auto' }}>
        <div className="row">
          <button className="btn">소리 없이</button>
          <button className="btn">건너뛰기</button>
        </div>
        <Link className="btn btn-primary" to="/session/result" replace>결과 보기</Link>
      </div>
    </Screen>
  )
}
