import { useEffect, useRef, useState } from 'react'
import { useStored, uid } from '../data/storage'
import { hasSeen, markSeen, useSeen } from '../state/progress'
import Modal from '../components/Modal'
import { HelpIcon, PencilIcon, TrashIcon } from '../components/Icons'
import u from '../components/ui.module.css'
import s from './Assessment.module.css'

const QUESTIONS = [
  ['疼痛與呼吸', '寵物有沒有疼痛？寵物有沒有呼吸不順的情形，如喘氣、呼吸費力？需要額外提供氧氣嗎？'],
  ['進食', '寵物可以主動進食嗎？每日進食量是否足夠嗎？需要飼主親手餵食嗎？需要使用餵食管嗎？'],
  ['水分補充', '寵物可以主動喝水嗎？每日飲水量足夠嗎？有沒有脫水的情形？需要透過皮下輸液等方式補充水分嗎？'],
  ['身體清潔', '寵物的身體有沒有維持乾淨？可以自己如廁嗎？皮膚和傷口有沒有保持乾淨？有沒有褥瘡或長時間受壓的不適？'],
  ['快樂與情緒', '寵物有開心的表現嗎？會不會回應家人的呼喚和陪伴？會不會對玩具、食物、喜歡的東西表達興趣？有沒有憂鬱、焦慮、害怕、孤單、無聊的表現？可以安排舒適的休息位置，讓牠靠近家人嗎？'],
  ['行動能力', '寵物可以自行起身及移動嗎？需要家人攙扶或輔具協助嗎？有沒有意願外出散步？有沒有癲癇、走路不穩或容易跌倒的情形？'],
  ['好日子是否多於壞日子', '最近一段時間，開心舒適的日子有沒有多於狀況不好的日子？難受、不舒服的日子是否越來越頻繁？'],
]
const INTRO = '我們朝夕和親愛的毛孩相處，走進獸醫診間時卻往往不知道怎麼精準說明毛孩的生活狀況。\n\n5H2M（HHHHHMM）寵物生活品質評估量表在2004年由獸醫學家Alice Villalobos開發，讓飼主可以簡易評估毛孩的生活品質，跟獸醫溝通醫療決定、安寧照護時也更有客觀依據。'
const HELP = '我們朝夕和親愛的毛孩相處，走進獸醫診間時卻往往不知道怎麼精準說明毛孩的生活狀況。5H2M（HHHHHMM）寵物生活品質評估量表在2004年由獸醫學家Alice Villalobos開發，讓飼主可以簡易評估毛孩的生活品質，跟獸醫溝通醫療決定、安寧照護時也更有客觀依據。評估表有七大項目，請仔細回想近期毛孩的狀況，給予1-10的評分。\n10分為狀況良好，0分為狀況不佳。\n總分35分以上代表生活品質不錯，分數低於35或是持續下滑代表需要多加注意。'
const TIPS = {
  score: '評估表有七大項目，請仔細回想近期毛孩的狀況，給予1-10的評分。\n\n10分為狀況良好，0分為狀況不佳。',
  total: '總分35分以上代表生活品質不錯，分數低於35或是持續下滑代表需要多加注意。',
  usage: '你可以在這裡查看每次填寫的分數，或者修改記錄。看診時也可以帶著這份趨勢表，讓獸醫更加清楚毛孩的狀況。',
}
interface Rec { id: string; date: string; scores: number[] }
const pad = (n: number) => String(n).padStart(2, '0')
const fmt = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
const today = () => fmt(new Date())
const md = (d: string) => d.slice(5).replace('-', '/')
const total = (a: number[]) => a.reduce((x, y) => x + y, 0)
/** 當週：週日～週六（與 Figma 11/01～11/07 一致） */
const weekOf = (date: string) => { const d = parse(date); const s0 = new Date(d); s0.setDate(d.getDate() - d.getDay()); return Array.from({ length: 7 }, (_, i) => { const x = new Date(s0); x.setDate(s0.getDate() + i); return fmt(x) }) }

function Chart({ week, recs, selId, onSelect, onDelete, onShiftWeek }: { week: string[]; recs: Rec[]; selId: string | null; onSelect: (id: string | null) => void; onDelete: (id: string) => void; onShiftWeek: (dir: 1 | -1) => void }) {
  const W = 310, H = 150, L = 14, R = 306
  const inWeek = recs.filter((r) => week.includes(r.date)).sort((a, b) => a.date.localeCompare(b.date))
  const px = (d: string) => L + 20 + (week.indexOf(d) / 6) * (R - L - 40)
  const py = (sc: number) => H - (sc / 70) * H
  const pts = inWeek.map((r) => ({ r, x: px(r.date), y: py(total(r.scores)) }))
  const sel = pts.find((p) => p.r.id === selId)
  const down = useRef<number | null>(null)
  return (
    <div className={s.chart} data-noswipe style={{ touchAction: 'pan-y' }}
      onPointerDown={(e) => { down.current = e.clientX }}
      onPointerMove={(e) => { if (down.current != null && Math.abs(e.clientX - down.current) > 10 && !e.currentTarget.hasPointerCapture(e.pointerId)) { try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* ignore */ } } }}
      onPointerUp={(e) => { if (down.current != null) { const dx = e.clientX - down.current; if (Math.abs(dx) > 40) onShiftWeek(dx < 0 ? 1 : -1) } down.current = null }}
      onPointerCancel={() => { down.current = null }}
      onClick={() => onSelect(null)}>
      <span className={s.yTop}>70</span><span className={s.y0} style={{ top: H - 12 }}>0</span>
      <svg width={W} height={H + 20} viewBox={`0 0 ${W} ${H + 20}`}>
        <path d={`M${L} 0V${H}H${R}`} stroke="#222" strokeWidth="1" fill="none" />
        {week.map((d) => <line key={d} x1={px(d)} x2={px(d)} y1={H} y2={H + 4} stroke="#222" />)}
        {pts.length > 1 && <polyline points={pts.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#222" strokeWidth="1" />}
        {pts.map((p) => (
          <g key={p.r.id} onClick={(e) => { e.stopPropagation(); onSelect(p.r.id) }} style={{ cursor: 'pointer' }}>
            <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
            <circle cx={p.x} cy={p.y} r={p.r.id === selId ? 6.5 : 4.5} fill="var(--primary)" />
          </g>
        ))}
        <text x={L} y={H + 16} fontSize="9" fill="#747474">{md(week[0])}</text>
        <text x={W / 2} y={H + 16} fontSize="8" fill="#a0a0a0" textAnchor="middle">‹ 左右滑動換週 ›</text>
        <text x={R} y={H + 16} fontSize="9" fill="#747474" textAnchor="end">{md(week[6])}</text>
      </svg>
      {sel && (
        <div className={s.pop} style={{ left: Math.min(Math.max(sel.x - 40, 0), W - 140), top: Math.max(sel.y - 50, 0) }} onClick={(e) => e.stopPropagation()}>
          <div><small>{md(sel.r.date)}</small><b>{total(sel.r.scores)}/70</b></div>
          <button className={u.iconBtn} onClick={() => onDelete(sel.r.id)} aria-label="刪除記錄"><TrashIcon width={16} height={16} /></button>
        </div>
      )}
    </div>
  )
}

export default function Assessment() {
  const [introSeen, markIntro] = useSeen('intro:1-1')
  const firstUse = useRef(!hasSeen('visited:1-1')).current
  const [recs, setRecs] = useStored<Rec[]>('assess:records', [])
  const [scores, setScores] = useState<number[]>(Array(7).fill(5))
  const [date, setDate] = useState(today())
  const [sel, setSel] = useState<string | null>(null)
  const [help, setHelp] = useState(false)
  const [tip, setTip] = useState<keyof typeof TIPS | null>(null)
  const dateRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => () => { if (hasSeen('intro:1-1')) markSeen('visited:1-1') }, [])

  const showTip = (k: keyof typeof TIPS) => { if (firstUse && !hasSeen(`tip:1-1:${k}`)) { markSeen(`tip:1-1:${k}`); setTip(k) } }
  const t0 = today()
  const shiftDays = (n: number) => { const d = parse(date); d.setDate(d.getDate() + n); const nd = fmt(d); setDate(nd > t0 ? t0 : nd); setSel(null) }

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
    if (r) { setScores(r.scores); setDate(r.date) }
  }
  const addRecord = () => {
    const id = uid()
    setRecs((l) => [...l.filter((r) => r.date !== date), { id, date, scores: [...scores] }])
    setSel(id)
    listRef.current?.scrollTo({ top: 0, behavior: 'smooth' })   // 回到最上方，讓人看見圖表多了一筆
    showTip('usage')
  }
  return (
    <div className={s.fixedPage}>
      <div className={s.fixedTop}>
        <div className={s.titleRow}>
          <h2 className={s.title}>寵物生活品質評估量表（5H2M）</h2>
          <button className={s.help} onClick={() => setHelp(true)} aria-label="說明"><HelpIcon width={20} height={20} /></button>
        </div>

        {chartVisible && <Chart week={weekOf(date)} recs={recs} selId={sel} onSelect={select} onDelete={(id) => { setRecs((l) => l.filter((r) => r.id !== id)); setSel(null) }}
          onShiftWeek={(dir) => { const d = parse(date); d.setDate(d.getDate() + dir * 7); const nd = fmt(d); if (dir > 0 && weekOf(date)[6] >= t0) return; setDate(nd > t0 ? t0 : nd); setSel(null) }} />}

        <div className={s.dateRow}>
          <button className={s.arrow} onClick={() => shiftDays(-1)} aria-label="前一天">‹</button>
          <label className={s.dateBtn}>
            <b>{date.replace(/-/g, '/')}</b><PencilIcon width={18} height={18} />
            <input ref={dateRef} type="date" value={date} max={t0} className={s.dateInput} onClick={() => dateRef.current?.showPicker?.()} onChange={(e) => { if (e.target.value) { setDate(e.target.value > t0 ? t0 : e.target.value); setSel(null) } }} />
          </label>
          <button className={s.arrow} onClick={() => shiftDays(1)} disabled={date >= t0} aria-label="後一天">›</button>
        </div>
      </div>

      <div className={s.cardsArea} ref={listRef}>
        {QUESTIONS.map(([t, d], i) => (
          <div key={t} className={u.card} style={{ padding: '16px 16px 18px', marginBottom: 16 }}>
            <div className={u.name}>{i + 1}. {t}</div>
            <p className={s.q}>{d}</p>
            <div className={s.slider} data-noswipe onPointerDown={() => showTip('score')}>
              <input type="range" min={0} max={10} step={1} value={scores[i]}
                style={{ ['--p' as string]: `${scores[i] * 10}%` }}
                onChange={(e) => setScores((a) => a.map((v, k) => (k === i ? +e.target.value : v)))} />
              <span className={s.val} style={{ left: `calc(${scores[i] * 10}% + ${8 - scores[i] * 1.6}px)` }}>{scores[i]}</span>
            </div>
          </div>
        ))}

        <div className={s.total} onClick={() => showTip('total')}>
          <div className={s.sum}>{sum}/70</div>
          <div className={s.note}>總分35分以上，生活品質不錯</div>
          {sum < 35 && <div className={`${s.note} ${s.warn}`}>分數低於35，需要多加注意</div>}
        </div>
        <button className={u.btn} onClick={addRecord}>加入記錄</button>
      </div>

      {help && <Modal onClose={() => setHelp(false)}><p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{HELP}</p></Modal>}
      {tip && <Modal onClose={() => setTip(null)}><p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{TIPS[tip]}</p></Modal>}
    </div>
  )
}
