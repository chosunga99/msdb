import { STAGE_NAMES, type Stage } from '../domain/stages'

export function StageBar({ stage }: { stage: Stage }) {
  return (
    <div className="stage-bar" role="img" aria-label={`${stage}단계 ${STAGE_NAMES[stage]}`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={s <= stage ? 'on' : ''} />
      ))}
    </div>
  )
}
