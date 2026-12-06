import { Link, useSearchParams } from 'react-router-dom'
import { Placeholder, Screen } from '../app/Screen'

type View = 'path' | 'cards'

export function LightPath() {
  // 보기 종류는 URL 쿼리에 둔다 → 뒤로가기로 돌아와도 그대로.
  const [params, setParams] = useSearchParams()
  const view: View = params.get('view') === 'cards' ? 'cards' : 'path'
  const setView = (v: View) => setParams({ view: v }, { replace: true })

  return (
    <Screen title="빛의 길">
      <div className="segment" role="group" aria-label="보기">
        <button aria-pressed={view === 'path'} onClick={() => setView('path')}>길</button>
        <button aria-pressed={view === 'cards'} onClick={() => setView('cards')}>카드</button>
      </div>
      <Placeholder>
        {view === 'path' ? '굽이진 길과 등불은 M6에서 그려요.' : '카드 보기(12개 묶음, 분류 칩)는 M6에서 만들어요.'}
      </Placeholder>
      <Link className="btn" to="/verse/1">예시 구절 카드 열기</Link>
    </Screen>
  )
}
