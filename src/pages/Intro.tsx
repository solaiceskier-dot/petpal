import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import { BackIcon } from '../components/Icons'
import s from './Intro.module.css'

/** 主頁進入後的「說明頁」：從白光淡出，標題→圖案→說明→功能說明→按鈕由上到下依序淡入 */
export default function Intro({ kind, title, art, body, lead, bullets, enter, onEnter }: { kind: 'sky' | 'forest'; title: string; art: ReactNode; body: string; lead: string; bullets: string[]; enter: string; onEnter: () => void }) {
  const nav = useNavigate()
  const fromHome = (useLocation().state as { fromHome?: boolean } | null)?.fromHome
  const d = (n: number) => ({ animationDelay: `${n}s` })
  return (
    <div className={`${s.page} ${kind === 'sky' ? s.sky : s.forest}`}>
      {fromHome && <div className={s.flash} />}
      <button className={s.back} onClick={() => nav('/')} aria-label="返回主頁"><BackIcon width={24} height={24} /></button>
      <div className={s.col}>
        <h1 className={s.in} style={d(0.15)}>{title}</h1>
        <div className={`${s.art} ${s.in}`} style={d(0.4)}>{art}</div>
        <p className={`${s.body} ${s.in}`} style={d(0.65)}>{body}</p>
        <p className={`${s.lead} ${s.in}`} style={d(0.9)}>{lead}</p>
        {bullets.map((b, i) => <p key={i} className={`${s.bullet} ${s.in}`} style={d(0.95 + i * 0.12)}>{b}</p>)}
        <button className={`${s.enter} ${s.in}`} style={d(1.35)} onClick={onEnter}>{enter}</button>
      </div>
      <BottomNav />
    </div>
  )
}
