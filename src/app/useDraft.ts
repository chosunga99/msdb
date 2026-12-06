import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * 화면 상태를 지금 기록 항목(location.key)에 묶어 sessionStorage에 둔다.
 * 다른 화면에 다녀와 뒤로가기로 돌아오면 입력하던 내용이 그대로 남는다.
 */
export function useDraft<T>(name: string, initial: () => T) {
  const { key } = useLocation()
  const storageKey = `msdb.draft.${name}.${key}`
  const [value, setValue] = useState<T>(() => {
    const saved = sessionStorage.getItem(storageKey)
    if (saved) {
      try {
        return JSON.parse(saved) as T
      } catch {
        /* 무시 */
      }
    }
    return initial()
  })
  useEffect(() => {
    sessionStorage.setItem(storageKey, JSON.stringify(value))
  }, [storageKey, value])
  const clear = () => sessionStorage.removeItem(storageKey)
  return [value, setValue, clear] as const
}
