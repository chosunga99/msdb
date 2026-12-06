import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/** 뒤로가기: 앱 안 기록이 있으면 바로 전 화면으로, 없으면(주소로 바로 열었을 때) 홈으로. */
export function useGoBack() {
  const navigate = useNavigate()
  const location = useLocation()
  return () => {
    if (location.key !== 'default') navigate(-1)
    else navigate('/', { replace: true })
  }
}

type Props = {
  title?: string
  back?: boolean
  right?: ReactNode
  children: ReactNode
}

export function Screen({ title, back = true, right, children }: Props) {
  const goBack = useGoBack()
  return (
    <div className="screen">
      {(title || back) && (
        <header className="topbar">
          {back ? (
            <button className="icon-btn" onClick={goBack} aria-label="뒤로">
              ‹
            </button>
          ) : (
            <span className="spacer" />
          )}
          <h1>{title}</h1>
          {right ?? <span className="spacer" />}
        </header>
      )}
      <main className="content">{children}</main>
    </div>
  )
}

export function Placeholder({ children }: { children: ReactNode }) {
  return <div className="placeholder">{children}</div>
}
