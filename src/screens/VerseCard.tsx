import { useParams } from 'react-router-dom'
import { Placeholder, Screen } from '../app/Screen'

export function VerseCard() {
  const { id } = useParams()
  return (
    <Screen title="구절 카드">
      <section className="card stack">
        <p style={{ margin: 0, fontWeight: 700 }}>구절 #{id}</p>
        <p className="sub" style={{ margin: 0 }}>개역개정</p>
      </section>
      <Placeholder>본문, 단계, 다음 복습일, 끊을 위치, 단계 골라 연습, 이 단계부터 다시 하기, 삭제는 M2·M4에서 붙어요.</Placeholder>
    </Screen>
  )
}
