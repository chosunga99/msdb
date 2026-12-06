import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { Screen, useGoBack } from '../app/Screen'
import { SplitEditor } from '../components/SplitEditor'
import { StageBar } from '../components/StageBar'
import { db } from '../db/db'
import { deleteVerse, updateSplits } from '../db/verses'
import { dueLabel, today } from '../domain/date'
import { autoSplit, toParts, toWords } from '../domain/split'
import { STAGE_NAMES, type Stage } from '../domain/stages'
import { formatRef } from '../domain/verseText'

export function VerseCard() {
  const id = Number(useParams().id)
  const goBack = useGoBack()
  const data = useLiveQuery(async () => {
    const verse = await db.verses.get(id)
    const progress = await db.progress.get(id)
    return { verse, progress }
  }, [id])
  const [editing, setEditing] = useState<number[] | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (!data) return <Screen title="구절 카드">{null}</Screen>
  const { verse, progress } = data
  if (!verse) {
    return (
      <Screen title="구절 카드">
        <p className="sub">구절을 찾을 수 없어요. 삭제되었을 수 있어요.</p>
        <Link className="btn" to="/" replace>홈으로</Link>
      </Screen>
    )
  }

  const words = toWords(verse.text)
  const stage = (progress?.stage ?? 1) as Stage
  const splits = editing ?? verse.splits
  const partCount = toParts(words, splits).length

  const saveSplits = async () => {
    if (editing) await updateSplits(verse.id, editing)
    setEditing(null)
  }
  const remove = async () => {
    await deleteVerse(verse.id)
    goBack()
  }

  return (
    <Screen title={formatRef(verse)} right={<span className="top-note">개역개정</span>}>
      <section className="card stage-card">
        <div style={{ flex: 1 }}>
          <p className="card-title">
            {stage}단계 · {STAGE_NAMES[stage]}
          </p>
          <StageBar stage={stage} />
          {progress && (
            <p className="sub" style={{ margin: '6px 0 0' }}>
              {progress.completed ? '완료한 구절' : `다음 복습 · ${dueLabel(progress.nextReview, today())}`}
            </p>
          )}
        </div>
      </section>

      <section className="card stack">
        <SplitEditor words={words} splits={splits} onChange={editing ? setEditing : undefined} />
        {editing ? (
          <>
            <p className="hint">어절 사이를 눌러 끊을 위치를 더하거나 빼요. 지금 {partCount}부분이에요.</p>
            <div className="row">
              <button className="btn" onClick={() => setEditing(null)}>취소</button>
              <button className="btn btn-primary" onClick={saveSplits}>저장</button>
            </div>
            <button className="btn btn-text" onClick={() => setEditing(autoSplit(words))}>자동으로 다시 나누기</button>
          </>
        ) : (
          <button className="btn-link" onClick={() => setEditing(verse.splits)}>끊을 위치 고치기</button>
        )}
      </section>

      <section className="stack">
        <p className="section-title">단계 골라 연습</p>
        <div className="stage-pick">
          {([1, 2, 3, 4, 5] as Stage[]).map((s) => (
            <Link key={s} to={`/session?verse=${verse.id}&stage=${s}`} className={s === stage ? 'on' : ''}
              aria-label={`${s}단계 ${STAGE_NAMES[s]} 연습`}>
              {s}
            </Link>
          ))}
        </div>
        <p className="sub" style={{ margin: 0 }}>아래 단계에서 연습해도 등불은 그대로예요</p>
      </section>

      <div className="stack" style={{ marginTop: 'auto' }}>
        {confirmDelete ? (
          <div className="card stack">
            <p style={{ margin: 0 }}>이 구절을 삭제할까요? 학습 기록도 함께 지워져요.</p>
            <div className="row">
              <button className="btn" onClick={() => setConfirmDelete(false)}>취소</button>
              <button className="btn btn-danger" onClick={remove}>삭제</button>
            </div>
          </div>
        ) : (
          <button className="btn btn-text danger" onClick={() => setConfirmDelete(true)}>구절 삭제</button>
        )}
      </div>
    </Screen>
  )
}
