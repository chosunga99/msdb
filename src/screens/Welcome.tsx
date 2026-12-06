import { Link } from 'react-router-dom'
import { Placeholder, Screen } from '../app/Screen'

export function Welcome() {
  return (
    <Screen title="말씀등불에 오신 것을 환영해요">
      <p className="sub" style={{ margin: 0 }}>하루 3~5분, 소리 내어 말하며 말씀을 마음에 새겨요.</p>
      <Placeholder>홈 화면에 설치하는 방법(아이폰·갤럭시), 마이크 권한, 음성 인식 지원 확인은 M7에서 채워요.</Placeholder>
      <Link className="btn btn-cta" to="/add" style={{ marginTop: 'auto' }}>첫 구절에 불 붙이기</Link>
    </Screen>
  )
}
