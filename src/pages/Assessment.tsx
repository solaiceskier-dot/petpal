import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import usePhoneHeight from '../components/usePhoneHeight'
import { useStored, uid } from '../data/storage'
import { useActivePetId } from '../data/game'
import { hasSeen, markSeen, useSeen } from '../state/progress'
import Modal from '../components/Modal'
import { CalendarIcon, HelpIcon, TrashIcon } from '../components/Icons'
import u from '../components/ui.module.css'
import s from './Assessment.module.css'

export const QUESTIONS = [
  ['疼痛與呼吸', '寵物有沒有疼痛？寵物有沒有呼吸不順的情形，如喘氣、呼吸費力？需要額外提供氧氣嗎？'],
  ['進食', '寵物可以主動進食嗎？每日進食量是否足夠嗎？需要飼主親手餵食嗎？需要使用餵食管嗎？'],
  ['水分補充', '寵物可以主動喝水嗎？每日飲水量足夠嗎？有沒有脫水的情形？需要透過皮下輸液等方式補充水分嗎？'],
  ['身體清潔', '寵物的身體有沒有維持乾淨？可以自己如廁嗎？皮膚和傷口有沒有保持乾淨？有沒有褥瘡或長時間受壓的不適？'],
  ['快樂與情緒', '寵物有開心的表現嗎？會不會回應家人的呼喚和陪伴？會不會對玩具、食物、喜歡的東西表達興趣？有沒有憂鬱、焦慮、害怕、孤單、無聊的表現？可以安排舒適的休息位置，讓牠靠近家人嗎？'],
  ['行動能力', '寵物可以自行起身及移動嗎？需要家人攙扶或輔具協助嗎？有沒有意願外出散步？有沒有癲癇、走路不穩或容易跌倒的情形？'],
  ['好日子是否多於壞日子', '最近一段時間，開心舒適的日子有沒有多於狀況不好的日子？難受、不舒服的日子是否越來越頻繁？'],
]
const INTRO = '我們朝夕和親愛的毛孩相處，走進獸醫診間時卻往往不知道怎麼精準說明毛孩的生活狀況。\n\n5H2M（HHHHHMM）寵物生活品質評估量表在2004年由獸醫學家Alice Villalobos開發，讓飼主可以簡易評估毛孩的生活品質，跟獸醫溝通醫療決定、安寧照護時也更有客觀依據。'
export const HelpBody = (): ReactNode => (
  <div style={{ fontSize: 12, lineHeight: '26px' }}>
    <p style={{ margin: '0 0 26px' }}>我們朝夕和親愛的毛孩相處，走進獸醫診間時卻往往不知道怎麼精準說明毛孩的生活狀況。</p>
    <p style={{ margin: '0 0 26px' }}>5H2M（HHHHHMM）寵物生活品質評估量表在2004年由獸醫學家Alice Villalobos開發，讓飼主可以簡易評估毛孩的生活品質，跟獸醫溝通醫療決定、安寧照護時也更有客觀依據。</p>
    <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
      <li style={{ display: 'flex', gap: 8, marginBottom: 26 }}><span>・</span><span>評估表有七大項目，請仔細回想近期毛孩的狀況，給予1-10的評分。</span></li>
      <li style={{ display: 'flex', gap: 8 }}><span>・</span><span>10分為狀況良好，0分為狀況不佳。</span></li>
    </ul>
  </div>
)
export const TIPS = {
  score: '評估表有七大項目，請仔細回想近期毛孩的狀況，給予1-10的評分。\n\n10分為狀況良好，0分為狀況不佳。',
  total: '總分35分以上代表生活品質不錯，分數低於35或是持續下滑代表需要多加注意。',
  usage: '你可以在這裡查看每次填寫的分數，或者修改記錄。看診時也可以帶著這份趨勢表，讓獸醫更加清楚毛孩的狀況。',
}
export interface Rec { id: string; date: string; scores: number[] }
export const pad = (n: number) => String(n).padStart(2, '0')
export const fmt = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const today = () => fmt(new Date())
export const md = (d: string) => d.slice(5).replace('-', '/')
export const total = (a: number[]) => a.reduce((x, y) => x + y, 0)
/** 當週：週日～週六（與 Figma 11/01～11/07 一致） */
export const weekOf = (date: string) => { const d = parse(date); const s0 = new Date(d); s0.setDate(d.getDate() - d.getDay()); return Array.from({ length: 7 }, (_, i) => { const x = new Date(s0); x.setDate(s0.getDate() + i); return fmt(x) }) }

export const WEEKS_BACK = 26
// 依 Figma（圖表 310×260）：Y 軸線在 x=14，X 軸線在圖表底部上方 19px，Y 軸線從 y=7 起
const CW = 310, AX = 14, RW = 292, TOP = 7, FOOT = 19
export const calcChartH = (ph: number) => Math.max(150, Math.min(260, ph - 525))

/** 單一週的折線（只含 X 軸線、點、X 軸標籤；Y 軸固定在外面，不跟著滑） */
function WeekChart({ week, h, recs, selId, onSelect, onDelete, onOpen }: { week: string[]; h: number; recs: Rec[]; selId: string | null; onSelect: (id: string | null) => void; onDelete?: (id: string) => void; onOpen?: (date: string) => void }) {
  const axisY = h - FOOT, plotH = axisY - TOP
  const inWeek = recs.filter((r) => week.includes(r.date)).sort((a, b) => a.date.localeCompare(b.date))
  const px = (d: string) => 20 + (week.indexOf(d) / 6) * (RW - 40)
  const py = (sc: number) => axisY - (sc / 70) * plotH
  const pts = inWeek.map((r) => ({ r, x: px(r.date), y: py(total(r.scores)) }))
  const sel = pts.find((p) => p.r.id === selId)
  const bx = sel ? (sel.x + 10 + 101 > RW ? sel.x - 10 - 101 : sel.x + 10) : 0
  return (
    <div className={s.slide} style={{ height: h }} onClick={() => onSelect(null)}>
      <svg width={RW} height={h} viewBox={`0 0 ${RW} ${h}`}>
        <line x1="0" x2={RW} y1={axisY} y2={axisY} stroke="#222" strokeWidth="1" />
        {pts.length > 1 && <polyline points={pts.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#222" strokeWidth="1" />}
        {pts.map((p) => (
          <g key={p.r.id} onClick={(e) => { e.stopPropagation(); onSelect(p.r.id) }} style={{ cursor: 'pointer' }}>
            <circle cx={p.x} cy={p.y} r="16" fill="transparent" />
            <circle cx={p.x} cy={p.y} r={p.r.id === selId ? 7 : 5} fill="var(--accent)" />
          </g>
        ))}
        <text x="0" y={axisY + 14} fontSize="10" fill="#222">{md(week[0])}</text>
        <text x={RW} y={axisY + 14} fontSize="10" fill="#222" textAnchor="end">{md(week[6])}</text>
      </svg>
      {sel && (
        <div className={s.pop} style={{ left: bx, top: Math.max(sel.y - 46, 0), cursor: onOpen ? 'pointer' : undefined }} role={onOpen ? 'button' : undefined} aria-label={onOpen ? `查看${md(sel.r.date)}的評估量表` : undefined} onClick={(e) => { e.stopPropagation(); onOpen?.(sel.r.date) }}>
          <div><small>{md(sel.r.date)}</small><b>{total(sel.r.scores)}/70</b></div>
          {onOpen ? <span style={{ fontSize: 16, color: '#8a8178' }}>›</span> : onDelete && <button className={u.iconBtn} onClick={(e) => { e.stopPropagation(); onDelete(sel.r.id) }} aria-label="刪除記錄"><TrashIcon width={17} height={17} /></button>}
        </div>
      )}
    </div>
  )
}

/** 圖表：Y 軸（70／0 與軸線）固定在左側；右邊的軌道可左右滑動換週（觸控、觸控板、滑鼠拖曳皆可） */
export function Chart({ weeks, weekIdx, h, recs, selId, onSelect, onDelete, onOpen, onWeekChange }: { weeks: string[][]; weekIdx: number; h: number; recs: Rec[]; selId: string | null; onSelect: (id: string | null) => void; onDelete?: (id: string) => void; onOpen?: (date: string) => void; onWeekChange: (idx: number) => void }) {
  const railRef = useRef<HTMLDivElement>(null)
  const settle = useRef<number | undefined>(undefined)
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)
  const programmatic = useRef(false)

  useLayoutEffect(() => { const el = railRef.current; if (el) el.scrollLeft = weekIdx * RW }, []) // eslint-disable-line
  useEffect(() => {   // 日期／加入記錄讓「要看的週」改變時，軌道捲過去
    const el = railRef.current; if (!el) return
    if (Math.round(el.scrollLeft / RW) !== weekIdx) {
      programmatic.current = true
      el.scrollTo({ left: weekIdx * RW, behavior: 'smooth' })
      window.setTimeout(() => { programmatic.current = false }, 500)
    }
  }, [weekIdx])

  const report = () => {
    const el = railRef.current; if (!el || programmatic.current || drag.current) return
    const i = Math.round(el.scrollLeft / RW)
    if (i !== weekIdx) onWeekChange(i)
  }
  const axisY = h - FOOT
  return (
    <div className={s.chartWrap} style={{ height: h }}>
      <span className={s.yLabel} style={{ top: 0 }}>70</span>
      <span className={s.yLabel} style={{ top: axisY - 12 }}>0</span>
      <i className={s.yLine} style={{ top: TOP, height: axisY - TOP }} />
      <div className={s.rail} data-noswipe ref={railRef}
        onScroll={() => { window.clearTimeout(settle.current); settle.current = window.setTimeout(report, 140) }}
        onPointerDown={(e) => { if (e.pointerType === 'mouse') drag.current = { x: e.clientX, left: railRef.current!.scrollLeft, moved: false } }}
        onPointerMove={(e) => {
          const d = drag.current; if (!d) return
          const dx = e.clientX - d.x
          if (!d.moved && Math.abs(dx) > 5) { d.moved = true; railRef.current!.classList.add(s.dragging); railRef.current!.setPointerCapture(e.pointerId) }
          if (d.moved) railRef.current!.scrollLeft = d.left - dx
        }}
        onPointerUp={(e) => {
          const d = drag.current; drag.current = null
          const el = railRef.current!
          if (d?.moved) {
            el.classList.remove(s.dragging)
            try { el.releasePointerCapture(e.pointerId) } catch { /* ignore */ }
            const target = Math.min(weeks.length - 1, Math.max(0, Math.round(el.scrollLeft / RW)))
            el.scrollTo({ left: target * RW, behavior: 'smooth' })
            window.clearTimeout(settle.current); settle.current = window.setTimeout(() => { if (target !== weekIdx) onWeekChange(target) }, 320)
          }
        }}
        onClickCapture={(e) => { if (drag.current?.moved) { e.stopPropagation(); e.preventDefault() } }}>
        {weeks.map((w) => <WeekChart key={w[0]} week={w} h={h} recs={recs} selId={selId} onSelect={onSelect} onDelete={onDelete} onOpen={onOpen} />)}
      </div>
    </div>
  )
}

export default function Assessment() {
  const [introSeen, markIntro] = useSeen('intro:1-1')
  const firstUse = useRef(!hasSeen('visited:1-1')).current
  const [recs, setRecs] = useStored<Rec[]>(`assess:records:${useActivePetId()}`, [])
  const [scores, setScores] = useState<number[]>(Array(7).fill(5))
  const t0 = today()
  const weeks = useMemo(() => { const cur = weekOf(t0); return Array.from({ length: WEEKS_BACK }, (_, i) => { const d = parse(cur[0]); d.setDate(d.getDate() - (WEEKS_BACK - 1 - i) * 7); return weekOf(fmt(d)) }) }, [t0])
  const idxOf = (d: string) => Math.max(0, weeks.findIndex((w) => w.includes(d)))
  const [date, setDate] = useState(t0)
  const [weekIdx, setWeekIdx] = useState(WEEKS_BACK - 1)   // 圖表目前看的週（滑動只改這個，不改填寫日期）
  const [sel, setSel] = useState<string | null>(null)
  const [help, setHelp] = useState(false)
  const [tip, setTip] = useState<keyof typeof TIPS | null>(null)
  const [page, setPage] = useState(0)
  const ph = usePhoneHeight()
  const chartH = calcChartH(ph)
  const dateRef = useRef<HTMLInputElement>(null)
  const pagerRef = useRef<HTMLDivElement>(null)
  useEffect(() => () => { if (hasSeen('intro:1-1')) markSeen('visited:1-1') }, [])

  const showTip = (k: keyof typeof TIPS) => { if (firstUse && !hasSeen(`tip:1-1:${k}`)) { markSeen(`tip:1-1:${k}`); setTip(k) } }
  /** 改填寫日期（箭頭、日期框）→ 圖表跳到那一週 */
  const changeDate = (nd: string) => { const d = nd > t0 ? t0 : nd; setDate(d); setWeekIdx(idxOf(d)); setSel(null) }
  const shiftDays = (n: number) => { const d = parse(date); d.setDate(d.getDate() + n); changeDate(fmt(d)) }

  if (!introSeen) {
    return (
      <div className={s.page}>
        <h2 className={s.title}>寵物生活品質評估量表（5H2M）</h2>
        <p className={s.introText}>{INTRO}</p>
        <button className={u.btn} onClick={markIntro}>開始填寫</button>
      </div>
    )
  }
  const sum = total(scores)
  const chartVisible = !firstUse || recs.length > 0
  const select = (id: string | null) => {
    setSel(id)
    const r = recs.find((x) => x.id === id)
    if (r) { setScores(r.scores); setDate(r.date) }   // 點圖上的點 → 把當天日期與分數帶回來
  }
  const addRecord = () => {
    const id = uid()
    setRecs((l) => [...l.filter((r) => r.date !== date), { id, date, scores: [...scores] }])
    setWeekIdx(idxOf(date)); setSel(id)               // 圖表跳到這筆記錄所在的週並選取
    pagerRef.current?.scrollTo({ left: 0, behavior: 'smooth' })
    showTip('usage')
  }
  const goPage = (i: number) => pagerRef.current?.scrollTo({ left: i * pagerRef.current.clientWidth, behavior: 'smooth' })

  return (
    <div className={s.fixedPage}>
      <div className={s.fixedTop}>
        <div className={s.titleRow}>
          <h2 className={s.title}>寵物生活品質評估量表（5H2M）</h2>
          <button className={s.help} onClick={() => setHelp(true)} aria-label="說明"><HelpIcon width={20} height={20} /></button>
        </div>

        {chartVisible && <Chart weeks={weeks} weekIdx={weekIdx} h={chartH} recs={recs} selId={sel} onSelect={select} onWeekChange={(i) => { setWeekIdx(i); setSel(null) }}
          onDelete={(id) => { setRecs((l) => l.filter((r) => r.id !== id)); setSel(null) }} />}

        <div className={s.dateRow}>
          <button className={s.arrow} onClick={() => shiftDays(-1)} aria-label="前一天">‹</button>
          <label className={s.dateBtn}>
            <b>{date.replace(/-/g, '/')}</b><CalendarIcon width={20} height={20} />
            <input ref={dateRef} type="date" value={date} max={t0} className={s.dateInput} onClick={() => dateRef.current?.showPicker?.()} onChange={(e) => { if (e.target.value) changeDate(e.target.value) }} />
          </label>
          <button className={s.arrow} onClick={() => shiftDays(1)} disabled={date >= t0} aria-label="後一天">›</button>
        </div>
      </div>

      {/* 評估卡片：一次一整張，左右滑動翻頁（不是捲軸）；第 8 頁是總分與加入記錄 */}
      <div className={s.pager} data-noswipe ref={pagerRef}
        onScroll={(e) => { const el = e.currentTarget; setPage(Math.round(el.scrollLeft / el.clientWidth)) }}>
        {QUESTIONS.map(([t, d], i) => (
          <div key={t} className={s.pageSlide}>
            <div className={u.card} style={{ padding: '16px 16px 18px' }}>
              <div className={u.name}>{i + 1}. {t}</div>
              <p className={s.q}>{d}</p>
              <div className={s.slider} onPointerDown={() => showTip('score')}>
                <input type="range" min={0} max={10} step={1} value={scores[i]} aria-label={`${t}分數`}
                  style={{ ['--p' as string]: `${scores[i] * 10}%` }}
                  onChange={(e) => setScores((a) => a.map((v, k) => (k === i ? +e.target.value : v)))} />
                <span className={s.val} style={{ left: `calc(${scores[i] * 10}% + ${8 - scores[i] * 1.6}px)` }}>{scores[i]}</span>
              </div>
            </div>
          </div>
        ))}
        <div className={s.pageSlide}>
          <div className={s.summary}>
            <div className={s.total} onClick={() => showTip('total')}>
              <div className={s.sum}>{sum}/70</div>
              {sum < 35 ? <div className={`${s.note} ${s.warn}`}>分數低於35，需要多加注意</div> : <div className={s.note}>總分35分以上，生活品質不錯</div>}
            </div>
            <button className={u.btn} onClick={addRecord}>加入記錄</button>
          </div>
        </div>
      </div>
      <div className={s.dots} aria-hidden>
        {Array.from({ length: QUESTIONS.length + 1 }, (_, i) => <button key={i} className={i === page ? s.dotOn : ''} onClick={() => goPage(i)} tabIndex={-1} />)}
      </div>

      {help && <Modal onClose={() => setHelp(false)} width={304}><HelpBody /></Modal>}
      {tip && <Modal onClose={() => setTip(null)}><p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{TIPS[tip]}</p></Modal>}
    </div>
  )
}
