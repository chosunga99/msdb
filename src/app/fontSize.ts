import { useEffect } from 'react'
import { db, type FontSize } from '../db/db'
import { useSettings } from '../db/settings'

export type { FontSize }

export const FONT_SIZE_LABELS: Record<FontSize, string> = {
  normal: '보통',
  large: '크게',
  xlarge: '아주 크게',
}

// 첫 화면이 깜빡이지 않도록 localStorage에 사본을 둔다. 기준 값은 Dexie Settings.fontSize.
const MIRROR_KEY = 'msdb.fontSize'

function readMirror(): FontSize | null {
  const v = localStorage.getItem(MIRROR_KEY)
  return v === 'normal' || v === 'large' || v === 'xlarge' ? v : null
}

export function applyFontSize(size: FontSize) {
  document.documentElement.dataset.fontSize = size
}

/** 앱 시작 시: 사본으로 바로 적용하고, M1에서 저장한 값이 있으면 DB로 옮긴다. */
export async function initFontSize() {
  const mirror = readMirror()
  applyFontSize(mirror ?? 'normal')
  if (mirror && !(await db.settings.get('app'))) {
    const { updateSettings } = await import('../db/settings')
    await updateSettings({ fontSize: mirror })
  }
}

/** 설정이 바뀌면 루트 글자 크기에 반영 */
export function FontSizeEffect() {
  const { fontSize } = useSettings()
  useEffect(() => {
    applyFontSize(fontSize)
    localStorage.setItem(MIRROR_KEY, fontSize)
  }, [fontSize])
  return null
}
