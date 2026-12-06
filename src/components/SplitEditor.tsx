import { toggleSplit } from '../domain/split'

type Props = {
  words: string[]
  splits: number[]
  onChange?: (splits: number[]) => void
}

/** 본문을 부분별로 보여 주고, onChange가 있으면 어절 사이를 눌러 끊을 위치를 고친다. */
export function SplitEditor({ words, splits, onChange }: Props) {
  const set = new Set(splits)
  let part = 0
  const editable = !!onChange
  return (
    <p className={`split-text${editable ? ' editable' : ''}`}>
      {words.map((w, i) => {
        if (i > 0 && set.has(i)) part++
        const on = set.has(i)
        return (
          <span key={i} className="split-unit">
            {i > 0 &&
              (editable ? (
                <button
                  type="button"
                  className={`gap${on ? ' on' : ''}`}
                  aria-label={on ? `${w} 앞 끊음 빼기` : `${w} 앞에서 끊기`}
                  aria-pressed={on}
                  onClick={() => onChange(toggleSplit(splits, i, words.length))}
                />
              ) : on ? (
                <span className="cut" aria-hidden="true" />
              ) : (
                ' '
              ))}
            <span className={`word${editable ? ` part-${part % 2}` : ''}`}>{w}</span>
          </span>
        )
      })}
    </p>
  )
}
