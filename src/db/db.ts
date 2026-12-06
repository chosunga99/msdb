import Dexie, { type EntityTable } from 'dexie'
import type { LocalDate } from '../domain/date'
import type { Stage } from '../domain/stages'

export type FontSize = 'normal' | 'large' | 'xlarge'

export interface Verse {
  id: number
  book: string // books.json의 name (개역개정 표기)
  chapter: number
  verseStart: number
  verseEnd?: number // 여러 절을 하나로 외울 때
  text: string // 정리된 본문 (어절은 공백으로 구분)
  splits: number[] // 새 부분이 시작되는 어절 인덱스
  createdAt: number // ms
  order: number // 등록 순서 (빛의 길·카드 보기 순서)
}

export interface Progress {
  verseId: number
  stage: Stage
  completed: boolean
  nextReview: LocalDate
  streak: number // 5단계 연속 정답
  cardInterval?: number // 완료 후 카드 뒤집기 간격(일)
  lastStudied?: LocalDate
  blankLevel?: number // 2단계 빈칸 양
}

export interface DayLog {
  date: LocalDate
  reviewedCount: number
}

export interface Settings {
  id: 'app'
  fontSize: FontSize
  weeklyGoal: number
  sessionLength: 4 | 7 | 14
  newPerDay: 0 | 1 | 2
  disabledMethods: string[]
  seenPathHint: boolean
  lastStudiedVerseId?: number
}

export const DEFAULT_SETTINGS: Settings = {
  id: 'app',
  fontSize: 'normal',
  weeklyGoal: 3,
  sessionLength: 7,
  newPerDay: 1,
  disabledMethods: [],
  seenPathHint: false,
}

export class AppDB extends Dexie {
  verses!: EntityTable<Verse, 'id'>
  progress!: EntityTable<Progress, 'verseId'>
  dayLogs!: EntityTable<DayLog, 'date'>
  settings!: EntityTable<Settings, 'id'>

  constructor(name = 'malsseum-deungbul') {
    super(name)
    this.version(1).stores({
      verses: '++id, order, book, [book+chapter]',
      progress: 'verseId, nextReview, stage',
      dayLogs: 'date',
      settings: 'id',
    })
  }
}

export const db = new AppDB()
