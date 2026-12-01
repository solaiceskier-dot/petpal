import { useRef, useState, type TouchEvent } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { SECTIONS } from '../config'
import { LISTS } from '../subs'
import BottomNav from '../components/BottomNav'
import SubTabs from '../components/SubTabs'
import Toast from '../components/Toast'
import { BackIcon } from '../components/Icons'
import Assessment from './Assessment'
import Keepsake from './Keepsake'
import ListSub from './ListSub'
import s from './SectionPage.module.css'

export default function SectionPage() {
  const { sectionId, subId } = useParams()
  const nav = useNavigate()
  const [sp, setSp] = useSearchParams()
  const [toast, setToast] = useState('')
  const start = useRef<{ x: number; y: number } | null>(null)
  const sec = SECTIONS.find((x) => x.id === sectionId) ?? SECTIONS[0]
  const idx = Math.max(0, sec.subs.findIndex((x) => x.id === subId))
  const sub = sec.subs[idx]
  const editId = sp.get('edit')
  const goSub = (i: number) => { if (i >= 0 && i < sec.subs.length && i !== idx) nav(`/s/${sec.id}/${sec.subs[i].id}`, { replace: true }) }

  const onTouchStart = (e: TouchEvent) => {
    const t = e.target as HTMLElement
    start.current = t.closest('[data-noswipe],input,textarea') ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const onTouchEnd = (e: TouchEvent) => {
    const st = start.current; start.current = null
    if (!st || document.body.hasAttribute('data-dragging') || editId) return
    const dx = e.changedTouches[0].clientX - st.x, dy = e.changedTouches[0].clientY - st.y
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) goSub(idx + (dx < 0 ? 1 : -1))
  }

  const body = sub.id === '1-1' ? <Assessment />
    : sub.id === '3-3' ? <Keepsake />
    : <ListSub key={sub.id} cfg={LISTS[sub.id]!} editId={editId} setEditId={(id) => setSp(id ? { edit: id } : {}, { replace: false })} />

  return (
    <div style={{ ['--accent' as string]: sec.color, ['--accent-soft' as string]: sec.soft }} className={s.root}>
      <div className="scroll" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <header className={s.header}>
          <button className={s.back} onClick={() => (editId ? setSp({}) : nav('/'))} aria-label="返回"><BackIcon width={24} height={24} /></button>
          <h1>{sec.name}</h1>
        </header>
        {!editId && <SubTabs labels={sec.subs.map((x) => x.label)} active={idx} onChange={goSub} />}
        {body}
      </div>
      <BottomNav onLocked={(l) => setToast(`「${l}」下一版開放`)} />
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
    </div>
  )
}
