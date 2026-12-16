import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { BackIcon } from './Icons'
import s from './TopBar.module.css'

/** 白底頁首：返回、置中標題、右側動作（✓ 等） */
export default function TopBar({ title, onBack, right, border = false, bg = 'var(--bg)' }: { title: string; onBack?: () => void; right?: ReactNode; border?: boolean; bg?: string }) {
  const nav = useNavigate()
  return (
    <header className={s.bar} style={{ borderBottom: border ? '1px solid #d9d9d9' : 'none', background: bg }}>
      <button className={s.back} onClick={onBack ?? (() => nav(-1))} aria-label="返回"><BackIcon width={24} height={24} /></button>
      <h1>{title}</h1>
      <div className={s.right}>{right}</div>
    </header>
  )
}
