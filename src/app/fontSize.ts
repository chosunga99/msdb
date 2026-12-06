import { useEffect, useState } from 'react'

export type FontSize = 'normal' | 'large' | 'xlarge'

export const FONT_SIZE_LABELS: Record<FontSize, string> = {
  normal: '보통',
  large: '크게',
  xlarge: '아주 크게',
}

// M1 임시 저장소: M2에서 Dexie Settings.fontSize로 옮긴다.
const KEY = 'msdb.fontSize'

export function loadFontSize(): FontSize {
  const v = localStorage.getItem(KEY)
  return v === 'large' || v === 'xlarge' ? v : 'normal'
}

export function applyFontSize(size: FontSize) {
  document.documentElement.dataset.fontSize = size
}

export function useFontSize() {
  const [size, setSize] = useState<FontSize>(loadFontSize)
  useEffect(() => {
    applyFontSize(size)
    localStorage.setItem(KEY, size)
  }, [size])
  return [size, setSize] as const
}
