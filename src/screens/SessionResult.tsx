import { Link } from 'react-router-dom'
import { Placeholder, Screen } from '../app/Screen'

export function SessionResult() {
  return (
    <Screen title="오늘의 등불을 밝혔어요" back={false}>
      <Placeholder>밝아진 등불, 구절별 다음 복습일, 함께한 날·주간 목표가 여기에 나와요.</Placeholder>
      <Link className="btn btn-cta" to="/" replace style={{ marginTop: 'auto' }}>홈으로</Link>
    </Screen>
  )
}
