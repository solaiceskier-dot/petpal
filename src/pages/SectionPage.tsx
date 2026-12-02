import { useEffect, useMemo, useRef, useState, type TouchEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { SECTIONS } from '../config'
import { LISTS } from '../subs'
import { HeaderCtx, type HeaderActions, type HeaderMode } from '../state/header'
import BottomNav from '../components/BottomNav'
import { host } from '../components/portal'
import SubTabs from '../components/SubTabs'
import { BackIcon, PlusCircleIcon, SaveCheckIcon } from '../components/Icons'
import Assessment from './Assessment'
import Keepsake from './Keepsake'
import ListSub from './ListSub'
import s from './SectionPage.module.css'

export default function SectionPage() {
  const { sectionId, subId } = useParams()
  const nav = useNavigate()
  const [mode, setMode] = useState<HeaderMode>('none')
  const actions = useRef<HeaderActions>({})
  const ctx = useMemo(() => ({ setMode, actions }), [])
  const start = useRef<{ x: number; y: number } | null>(null)
  const sec = SECTIONS.find((x) => x.id === sectionId) ?? SECTIONS[0]
  const idx = Math.max(0, sec.subs.findIndex((x) => x.id === subId))
  const sub = sec.subs[idx]
  const editing = mode === 'save'
  useEffect(() => {
    const el = host()
    el.style.setProperty('--accent', sec.color); el.style.setProperty('--accent-soft', sec.soft)
    return () => { el.style.removeProperty('--accent'); el.style.removeProperty('--accent-soft') }
  }, [sec])
  const goSub = (i: number) => { if (i >= 0 && i < sec.subs.length && i !== idx) nav(`/s/${sec.id}/${sec.subs[i].id}`, { replace: true }) }

  const onTouchStart = (e: TouchEvent) => {
    const t = e.target as HTMLElement
    start.current = t.closest('[data-noswipe],input,textarea') ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const onTouchEnd = (e: TouchEvent) => {
    const st = start.current; start.current = null
    if (!st || document.body.hasAttribute('data-dragging') || editing) return
    const dx = e.changedTouches[0].clientX - st.x, dy = e.changedTouches[0].clientY - st.y
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) goSub(idx + (dx < 0 ? 1 : -1))
  }

  const body = sub.id === '1-1' ? <Assessment />
    : sub.id === '3-3' ? <Keepsake />
    : <ListSub key={sub.id} cfg={LISTS[sub.id]!} />

  return (
    <HeaderCtx.Provider value={ctx}>
      <div style={{ ['--accent' as string]: sec.color, ['--accent-soft' as string]: sec.soft }} className={s.root}>
        <div className="scroll" style={sub.id === '1-1' ? { overflow: 'hidden' } : undefined} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <header className={s.header}>
            <button className={s.back} onClick={() => (actions.current.onBack ? actions.current.onBack() : nav('/'))} aria-label="返回"><BackIcon width={24} height={24} /></button>
            <h1>{sec.name}</h1>
            {mode === 'add' && <button className={s.right} onClick={() => actions.current.onAdd?.()} aria-label="新增"><PlusCircleIcon /></button>}
            {mode === 'save' && <button className={s.right} onClick={() => actions.current.onSave?.()} aria-label="儲存"><SaveCheckIcon /></button>}
          </header>
          {!editing && <SubTabs labels={sec.subs.map((x) => x.label)} active={idx} onChange={goSub} />}
          {body}
        </div>
        <BottomNav />
      </div>
    </HeaderCtx.Provider>
  )
}
