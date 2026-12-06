import { db, type AppDB, type DayLog, type Progress, type Settings, type Verse } from './db'
import { today } from '../domain/date'

export const BACKUP_APP = 'malsseum-deungbul'
export const BACKUP_VERSION = 1

export interface BackupFile {
  app: typeof BACKUP_APP
  version: number
  exportedAt: string
  verses: Verse[]
  progress: Progress[]
  dayLogs: DayLog[]
  settings: Settings[]
}

export async function exportBackup(database: AppDB = db): Promise<BackupFile> {
  return database.transaction('r', [database.verses, database.progress, database.dayLogs, database.settings], async () => ({
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    verses: await database.verses.toArray(),
    progress: await database.progress.toArray(),
    dayLogs: await database.dayLogs.toArray(),
    settings: await database.settings.toArray(),
  }))
}

export class BackupError extends Error {}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)

/** 가져올 파일 검사. 문제가 있으면 BackupError(사용자에게 보여 줄 문구) */
export function parseBackup(text: string): BackupFile {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new BackupError('백업 파일을 읽을 수 없어요. 말씀등불에서 내보낸 파일인지 확인해 주세요.')
  }
  if (!isObj(data) || data.app !== BACKUP_APP) {
    throw new BackupError('말씀등불 백업 파일이 아니에요.')
  }
  if (typeof data.version !== 'number' || data.version > BACKUP_VERSION) {
    throw new BackupError('더 새로운 버전의 앱에서 만든 백업이에요. 앱을 새로 고친 뒤 다시 시도해 주세요.')
  }
  for (const key of ['verses', 'progress', 'dayLogs', 'settings'] as const) {
    if (!Array.isArray(data[key])) throw new BackupError('백업 파일 내용이 올바르지 않아요.')
  }
  const verses = data.verses as unknown[]
  const ok = verses.every(
    (v) =>
      isObj(v) &&
      typeof v.id === 'number' &&
      typeof v.book === 'string' &&
      typeof v.chapter === 'number' &&
      typeof v.verseStart === 'number' &&
      typeof v.text === 'string' &&
      Array.isArray(v.splits),
  )
  if (!ok) throw new BackupError('백업 파일의 구절 정보가 올바르지 않아요.')
  return data as unknown as BackupFile
}

/** 기기의 데이터를 모두 지우고 백업 내용으로 바꾼다. */
export async function restoreBackup(backup: BackupFile, database: AppDB = db) {
  await database.transaction('rw', [database.verses, database.progress, database.dayLogs, database.settings], async () => {
    await Promise.all([database.verses.clear(), database.progress.clear(), database.dayLogs.clear(), database.settings.clear()])
    await database.verses.bulkAdd(backup.verses)
    await database.progress.bulkAdd(backup.progress)
    await database.dayLogs.bulkAdd(backup.dayLogs)
    await database.settings.bulkAdd(backup.settings)
  })
}

export function backupFileName(): string {
  return `말씀등불-백업-${today()}.json`
}

/** 브라우저 다운로드로 내보내기 (기기 밖으로 보내지 않음) */
export async function downloadBackup() {
  const data = await exportBackup()
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = backupFileName()
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
  return data.verses.length
}
