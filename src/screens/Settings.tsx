import { useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { FONT_SIZE_LABELS, type FontSize } from '../app/fontSize'
import { Placeholder, Screen } from '../app/Screen'
import { BackupError, downloadBackup, parseBackup, restoreBackup, type BackupFile } from '../db/backup'
import { db } from '../db/db'
import { updateSettings, useSettings } from '../db/settings'

const SIZES: FontSize[] = ['normal', 'large', 'xlarge']

export function Settings() {
  const { fontSize } = useSettings()
  const count = useLiveQuery(() => db.verses.count(), [], 0)
  const fileRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<BackupFile | null>(null)
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null)

  const exportNow = async () => {
    const n = await downloadBackup()
    setMessage({ text: `${n}구절을 백업 파일로 내보냈어요.` })
  }

  const pickFile = async (file: File | undefined) => {
    if (!file) return
    setMessage(null)
    try {
      setPending(parseBackup(await file.text()))
    } catch (e) {
      setMessage({ text: e instanceof BackupError ? e.message : '백업 파일을 읽지 못했어요.', error: true })
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const restore = async () => {
    if (!pending) return
    await restoreBackup(pending)
    setMessage({ text: `${pending.verses.length}구절을 가져왔어요.` })
    setPending(null)
  }

  return (
    <Screen title="설정">
      <section className="card stack">
        <h2 className="card-title">글자 크기</h2>
        <div className="segment" role="group" aria-label="글자 크기">
          {SIZES.map((s) => (
            <button key={s} aria-pressed={fontSize === s} onClick={() => updateSettings({ fontSize: s })}>
              {FONT_SIZE_LABELS[s]}
            </button>
          ))}
        </div>
        <p className="sub" style={{ margin: 0 }}>글자가 이 크기로 보여요.</p>
      </section>

      <section className="card stack">
        <h2 className="card-title">백업</h2>
        <p className="sub" style={{ margin: 0 }}>
          구절과 학습 기록은 이 기기에만 저장돼요. 브라우저 데이터가 지워질 때를 대비해 가끔 백업 파일로 내보내 두세요.
        </p>
        <button className="btn" onClick={exportNow}>백업 내보내기</button>
        <button className="btn" onClick={() => fileRef.current?.click()}>백업 가져오기</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => pickFile(e.target.files?.[0])} />
        {pending && (
          <div className="card stack notice">
            <p style={{ margin: 0 }}>
              지금 이 기기의 {count}구절과 학습 기록을 지우고, 백업의 {pending.verses.length}구절로 바꿀까요?
            </p>
            <p className="sub" style={{ margin: 0 }}>백업 만든 날: {pending.exportedAt.slice(0, 10)}</p>
            <div className="row">
              <button className="btn" onClick={() => setPending(null)}>취소</button>
              <button className="btn btn-primary" onClick={restore}>가져오기</button>
            </div>
          </div>
        )}
        {message && <p className={message.error ? 'error' : 'ok'} role="status">{message.text}</p>}
      </section>

      <Placeholder>주간 목표, 세션 길이, 새 구절 수, 복습 방식 끄기, 음성 처리 안내는 M7에서 채워요.</Placeholder>
    </Screen>
  )
}
