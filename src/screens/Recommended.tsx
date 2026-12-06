import recommended from '../data/recommended.json'
import { Placeholder, Screen } from '../app/Screen'

export function Recommended() {
  const total = recommended.reduce((n, g) => n + g.verses.length, 0)
  return (
    <Screen title="추천 구절">
      <p className="sub" style={{ margin: 0 }}>{total}구절 · {recommended.length}묶음</p>
      <Placeholder>묶음 접고 펴기, 진행 막대, "등록하기"는 M2에서 만들어요.</Placeholder>
    </Screen>
  )
}
