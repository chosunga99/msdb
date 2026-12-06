import { FONT_SIZE_LABELS, useFontSize, type FontSize } from '../app/fontSize'
import { Placeholder, Screen } from '../app/Screen'

const SIZES: FontSize[] = ['normal', 'large', 'xlarge']

export function Settings() {
  const [size, setSize] = useFontSize()
  return (
    <Screen title="설정">
      <section className="card stack">
        <h2 style={{ margin: 0, fontSize: '1rem' }}>글자 크기</h2>
        <div className="segment" role="group" aria-label="글자 크기">
          {SIZES.map((s) => (
            <button key={s} aria-pressed={size === s} onClick={() => setSize(s)}>
              {FONT_SIZE_LABELS[s]}
            </button>
          ))}
        </div>
        <p className="sub" style={{ margin: 0 }}>글자가 이 크기로 보여요.</p>
      </section>
      <Placeholder>주간 목표, 세션 길이, 새 구절 수, 복습 방식 끄기, 백업, 음성 처리 안내는 M7에서 채워요.</Placeholder>
    </Screen>
  )
}
