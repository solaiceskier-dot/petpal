import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useStored, uid } from '../../data/storage'
import { hasSeen, markSeen, useSeen } from '../../state/progress'
import usePhoneHeight from '../../components/usePhoneHeight'
import usePhoneSize from '../../components/usePhoneSize'
import { host } from '../../components/portal'
import TopBar from '../../components/TopBar'
import BottomNav from '../../components/BottomNav'
import Toast from '../../components/Toast'
import { HelpIcon } from '../../components/Icons'
import DangerConfirm from '../../components/DangerConfirm'
import useLeaveGuard from '../../components/useLeaveGuard'
import PetSwitch from './PetSwitch'
import { Chart, HelpBody, QUESTIONS, TIPS, WEEKS_BACK, calcChartH, fmt, parse, today, total, weekOf, type Rec } from '../Assessment'
import { useForestPet } from './data'
import s from './forest.module.css'

const Overlay = ({ children, onClose }: { children: ReactNode; onClose: () => void }) => createPortal(<div className={s.back} onClick={onClose}><div onClick={(e) => e.stopPropagation()} style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>{children}</div></div>, host())

const STATUS = ['提前規劃', '目前需要', '沒什麼，進來看看']

/** 2-1 選擇要規劃的寵物 */
export function ForestPet() {
  const nav = useNavigate()
  const { pets, pet, setPid } = useForestPet()
  return (
    <div className={s.sel}>
      <TopBar title="" bg="transparent" />
      <h2>你要幫誰規劃呢？</h2>
      <p className={s.sub}>選擇或是新增毛孩，幫物做專屬的規劃吧</p>
      <div className={s.pets} data-noswipe>
        {pets.map((p) => (
          <button key={p.id} className={`${s.petCard} ${pet?.id === p.id ? s.on : ''}`} onClick={() => { setPid(p.id); nav('/forest/status') }}>
            <i style={p.photo ? { backgroundImage: `url(${p.photo})` } : undefined}>{!p.photo && p.name.slice(0, 1)}</i><b>{p.name}</b>
          </button>
        ))}
        <button className={`${s.petCard} ${s.addCard}`} onClick={() => nav('/me/pet/new')}><i>＋</i><b>&nbsp;</b></button>
      </div>
      <BottomNav />
    </div>
  )
}

/** 2-1 狀況 */
export function ForestStatus() {
  const nav = useNavigate()
  const { pet } = useForestPet()
  const [st, setSt] = useStored<string>(`forest:status:${pet?.id}`, '')
  const [, markSetup] = useSeen('forest:setup')
  const [introSeen] = useSeen('forest:assessIntro')
  const next = () => { markSetup(); nav(introSeen ? '/forest/menu' : '/forest/assess', { replace: true }) }
  return (
    <div className={s.sel}>
      <TopBar title="" bg="transparent" />
      <h2>目前的狀況</h2>
      <p className={s.sub}>甚麼樣的契機讓你來呢!</p>
      <div className={s.opts}>{STATUS.map((o) => <button key={o} className={`${s.opt} ${st === o ? s.on : ''}`} onClick={() => setSt(o)}>{o}</button>)}</div>
      <button className={s.go} onClick={next}>開始規劃 <span aria-hidden>→</span></button>
      <BottomNav />
    </div>
  )
}

/** 規劃森林功能頁 */
export function ForestMenu() {
  const { pet } = useForestPet()
  return <ForestMenuInner key={pet?.id} />
}
function ForestMenuInner() {
  const nav = useNavigate()
  const loc = useLocation()
  const [setup] = useSeen('forest:setup')
  const { pet } = useForestPet()
  const [recs, setRecs] = useStored<Rec[]>(`forest:assess:${pet?.id}`, [])
  const t0 = today()
  const weeks = useMemo(() => { const cur = weekOf(t0); return Array.from({ length: WEEKS_BACK }, (_, i) => { const d = parse(cur[0]); d.setDate(d.getDate() - (WEEKS_BACK - 1 - i) * 7); return weekOf(fmt(d)) }) }, [t0])
  const [weekIdx, setWeekIdx] = useState(() => { const last = [...recs].sort((a, b) => a.date.localeCompare(b.date)).pop(); const i = last ? weeks.findIndex((w) => w.includes(last.date)) : -1; return i >= 0 ? i : WEEKS_BACK - 1 })
  const [sel, setSel] = useState<string | null>(null)
  const [delId, setDelId] = useState<string | null>(null)
  const [help, setHelp] = useState(false)
  const [tip, setTip] = useState(false)
  const [toast, setToast] = useState('')
  const ph = usePhoneHeight()
  const { w } = usePhoneSize()
  const k = Math.min(1, Math.max(0.8, (w - 40) / 310))
  const ch = calcChartH(ph + 40)
  const first = !hasSeen('forest:assess:done') && recs.length === 0
  useEffect(() => { if ((loc.state as { added?: boolean } | null)?.added && !hasSeen('forest:tip:usage')) { markSeen('forest:tip:usage'); setTip(true) } }, []) // eslint-disable-line
  if (!setup) return <Navigate to="/forest/pet" replace />
  return (
    <div className={s.page}>
      <TopBar title="規劃森林" onBack={() => nav('/')} right={<PetSwitch />} />
      <div className={s.fn}>
        <h1 className={s.h1}>寵物生活品質評估量表（5H2M）<button className={s.help} onClick={() => setHelp(true)} aria-label="說明"><HelpIcon width={16} height={16} /></button></h1>
        <div style={{ zoom: k, width: 310, margin: '12px auto 0' }}>
          <Chart weeks={weeks} weekIdx={weekIdx} h={ch} recs={recs} selId={sel} onSelect={setSel} onWeekChange={(i) => { setWeekIdx(i); setSel(null) }}
            onDelete={(id) => setDelId(id)} />
        </div>
        <button className={`${s.bigBtn} ${s.fill1}`} onClick={() => nav('/forest/assess')}>{first ? '開始填寫' : '填寫量表'}</button>
        <div className={s.fnList}>
          <button className={`${s.bigBtn} ${s.m1}`} onClick={() => nav('/forest/med')}>醫療</button>
          <button className={`${s.bigBtn} ${s.m2}`} onClick={() => setToast('長照機構尚未開放')}>長照</button>
          <button className={`${s.bigBtn} ${s.m3}`} onClick={() => setToast('禮儀機構尚未開放')}>禮儀</button>
        </div>
      </div>
      {delId && <DangerConfirm title="要刪除這筆評估記錄嗎？" body="刪除後，這一天的分數將從折線圖移除，無法復原。" yesLabel="刪除" onNo={() => setDelId(null)} onYes={() => { setRecs((l) => l.filter((r) => r.id !== delId)); setSel(null); setDelId(null) }} />}
      {help && <Overlay onClose={() => setHelp(false)}><div className={s.win}><HelpBody /></div></Overlay>}
      {tip && <Overlay onClose={() => setTip(false)}><div className={s.win}>{TIPS.usage}</div></Overlay>}
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
      <BottomNav />
    </div>
  )
}

/** 評估表（首次先看引導） */
export function ForestAssess() {
  const { pet } = useForestPet()
  return <ForestAssessInner key={pet?.id} />
}
function ForestAssessInner() {
  const nav = useNavigate()
  const { pet } = useForestPet()
  const [introSeen, markIntro] = useSeen('forest:assessIntro')
  const firstUse = useRef(!hasSeen('forest:assess:done')).current
  const [recs, setRecs] = useStored<Rec[]>(`forest:assess:${pet?.id}`, [])
  const [scores, setScores] = useState<number[]>(Array(7).fill(7))
  const [date, setDate] = useState(today())
  const [help, setHelp] = useState(false)
  const [tip, setTip] = useState<'score' | 'total' | null>(null)
  const sumRef = useRef<HTMLDivElement>(null)
  const t0 = today()
  const showTip = (k: 'score' | 'total') => { if (firstUse && !hasSeen(`forest:tip:${k}`)) { markSeen(`forest:tip:${k}`); setTip(k) } }
  useEffect(() => {   // 滑到總分區塊時彈出視窗 2（首次）
    const el = sumRef.current; if (!el || !firstUse || !introSeen) return
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) showTip('total') }), { threshold: 0.9 })
    io.observe(el); return () => io.disconnect()
  }, [introSeen]) // eslint-disable-line
  const dirty = date !== t0 || scores.some((v) => v !== 7)
  const { requestLeave, dialog } = useLeaveGuard(dirty, () => nav(-1))
  const pick = (d: string) => { const r = recs.find((x) => x.date === d); setDate(d); if (r) setScores(r.scores) }
  if (!introSeen) {
    return (
      <div className={s.page} style={{ display: 'flex', flexDirection: 'column' }}>
        <TopBar title="評估表" />
        <div className={s.intro} style={{ flex: 1 }}>
          <div className={s.mid}>
            <h2 style={{ marginBottom: 26 }}>寵物生活品質評估量表<br />（5H2M）</h2>
            <p>我們朝夕和親愛的毛孩相處，走進獸醫診間時卻往往不知道怎麼精準說明毛孩的生活狀況。</p>
            <p>5H2M（HHHHHMM）寵物生活品質評估量表在2004年由獸醫學家Alice Villalobos開發，讓飼主可以簡易評估毛孩的生活品質，跟獸醫溝通醫療決定、安寧照護時也更有客觀依據。</p>
          </div>
          <button className={s.btnO} onClick={markIntro}>開始填寫</button>
        </div>
        <BottomNav />
      </div>
    )
  }
  const sum = total(scores)
  const add = () => {
    setRecs((l) => [...l.filter((r) => r.date !== date), { id: uid(), date, scores: [...scores] }])
    markSeen('forest:assess:done'); nav('/forest/menu', { replace: true, state: { added: true } })
  }
  return (
    <div className={s.page}>
      <TopBar title="評估表" onBack={requestLeave} right={<PetSwitch />} />
      <div style={{ padding: '0 24px', textAlign: 'center' }}>
        <h1 className={s.h1}>寵物生活品質評估量表（5H2M）{!firstUse && <button className={s.help} onClick={() => setHelp(true)} aria-label="說明"><HelpIcon width={16} height={16} /></button>}</h1>
      </div>
      <label className={s.date}>{date.replace(/-/g, '/')}<input type="date" value={date} max={t0} onClick={(e) => { try { e.currentTarget.showPicker?.() } catch { /* 原生行為 */ } }} onChange={(e) => e.target.value && pick(e.target.value > t0 ? t0 : e.target.value)} aria-label="日期" /></label>
      {QUESTIONS.map(([t, d], i) => (
        <div key={t} className={s.qcard} onPointerDown={() => showTip('score')} onPointerEnter={() => showTip('score')}>
          <b>{i + 1}. {t}</b><p>{d}</p>
          <div className={s.sl}>
            <input type="range" min={0} max={10} step={1} value={scores[i]} aria-label={`${t}分數`} style={{ ['--p' as string]: `${scores[i] * 10}%` }}
              onChange={(e) => setScores((a) => a.map((v, k) => (k === i ? +e.target.value : v)))} />
            <span style={{ left: `calc(${scores[i] * 10}% + ${7 - scores[i] * 1.4}px)` }}>{scores[i]}</span>
          </div>
        </div>
      ))}
      <div className={s.sum} ref={sumRef}><b>{sum}/70</b><small>{sum >= 35 ? '總分35分以上，生活品質不錯，繼續維持吧！' : '分數低於35，需多加注意'}</small></div>
      <div style={{ padding: '0 24px' }}><button className={s.btnO} onClick={add}>加入記錄</button></div>
      {dialog}
      {help && <Overlay onClose={() => setHelp(false)}><div className={s.win}><HelpBody /></div></Overlay>}
      {tip && <Overlay onClose={() => setTip(null)}><div className={s.win}>{TIPS[tip]}</div></Overlay>}
      <BottomNav />
    </div>
  )
}
