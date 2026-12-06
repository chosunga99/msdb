import { Link } from 'react-router-dom'
import { Placeholder, Screen } from '../app/Screen'

export function VerseAdd() {
  return (
    <Screen title="구절 등록">
      <Placeholder>책·장·절 선택, 본문 붙여넣기, 오타 확인, 자동 분할 결과는 M2에서 만들어요.</Placeholder>
      <Link className="btn" to="/recommended">추천 구절에서 고르기</Link>
      <button className="btn btn-cta" style={{ marginTop: 'auto' }} disabled>저장</button>
    </Screen>
  )
}
