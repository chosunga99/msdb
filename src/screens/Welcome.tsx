import { Link } from 'react-router-dom'
import { Placeholder, Screen } from '../app/Screen'

/** 첫 실행 안내. 구절이 0개면 홈 자리에 나온다(asHome). */
export function Welcome({ asHome = false }: { asHome?: boolean }) {
  return (
    <Screen title="말씀등불" back={!asHome}>
      <p style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>말씀에 첫 불을 붙여 볼까요?</p>
      <p className="sub" style={{ margin: 0 }}>하루 3~5분, 소리 내어 말하며 말씀을 마음에 새겨요.</p>
      <Placeholder>홈 화면에 설치하는 방법(아이폰·갤럭시), 마이크 권한, 음성 인식 지원 확인은 M7에서 채워요.</Placeholder>
      <div className="stack" style={{ marginTop: 'auto' }}>
        <Link className="btn btn-cta" to="/add">첫 구절에 불 붙이기</Link>
        <Link className="btn" to="/recommended">추천 구절에서 고르기</Link>
      </div>
    </Screen>
  )
}
