import { useMemo, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { THEMES, THEME_BLURB, TOTAL_POINTS, useSettings, useVisits, type ThemeId, type Visit } from '../data/game'
import TopBar from '../components/TopBar'
import BottomNav from '../components/BottomNav'
import Toast from '../components/Toast'
import { host } from '../components/portal'
import { ChevronDownIcon } from '../components/Icons'
import s from './Journey.module.css'

const LINK: Partial<Record<ThemeId, string>> = { forest: '農業部全國獸醫師執業、診療機構開業查詢↗', valley: '農業部合法寵物業者名單↗' }
const THEME_NAME: Record<ThemeId, string> = { forest: '醫護森林', valley: '長照山谷', garden: '回憶花園', harbor: '道別港灣', hollow: '心靈樹洞' }
const PERIOD = { from: '10-01', to: '10-12' }   // 期間任務 1 的活動期間

/** Figma 任務視窗：白色圓角卡，關閉鈕是卡片下緣中央的白色圓形 ✕ */
function TaskSheet({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return createPortal(
    <div className={s.sheetBack} onClick={onClose}>
      <div className={s.sheetCard} onClick={(e) => e.stopPropagation()}>
        <div className={s.sheetScroll}>{children}</div>
        <button className={s.sheetX} onClick={onClose} aria-label="關閉">✕</button>
      </div>
    </div>, host())
}

export default function Journey() {
  const nav = useNavigate()
  const { visits } = useVisits()
  const [open, setOpen] = useState<string | null>(null)
  const done = (t: ThemeId) => visits.filter((v) => v.theme === t).length
  const ranked = [...THEMES].sort((a, b) => done(b.id) - done(a.id)).slice(0, 3)
  // 期間任務 1：10/1～10/12 內完成的長照山谷任務次數（上限 2）
  const year = new Date().getFullYear()
  const m1 = Math.min(2, visits.filter((v) => v.theme === 'valley' && v.at >= `${year}-${PERIOD.from}` && v.at <= `${year}-${PERIOD.to}`).length)
  const MISSIONS = [
    { id: 'm1', range: '10/1-10/12', title: `完成 2 次動物長照任務 (${m1}/2)`, desc: '可到長照山谷查看新任務，並選定自己…', emoji: '🥣' },
    { id: 'm2', range: '11/7 當日限定', title: '查看背包的經驗卡1張', desc: '點選小旅途中的一區域，即可知道目前…', emoji: '🪇' },
  ]
  return (
    <div className="scroll" style={{ background: '#f4f4f4' }}>
      <TopBar title="旅程紀錄" onBack={() => nav('/')} />
      <div className={s.page}>
        <div className={s.head}><h2>目前達成進度</h2></div>
        <div className={s.card}>
          <button className={s.planLink} onClick={() => nav('/journey/plan')}>完整規劃</button>
          {ranked.map((t, i) => {
            const pct = Math.min(100, Math.round((done(t.id) / TOTAL_POINTS[t.id]) * 100))
            return (
              <div key={t.id} className={s.row}>
                <h3>NO.{i + 1}　{t.name}</h3>
                <div className={s.track} role="progressbar" aria-valuenow={pct}><i style={{ width: `${pct}%` }} /></div>
                <p>{THEME_BLURB[t.id]}</p>
              </div>
            )
          })}
        </div>
        <h2 className={s.sec}>期間任務</h2>
        {MISSIONS.map((m) => (
          <button key={m.id} className={s.mission} onClick={() => setOpen(m.id)}>
            <div><small>{m.range}</small><b>{m.title}</b><span>{m.desc}</span></div>
            <em>{m.emoji}</em>
          </button>
        ))}
      </div>
      {open === 'm1' && (
        <TaskSheet onClose={() => setOpen(null)}>
          <div className={s.pop}>
            <h4>完成 2 次動物長照任務</h4>
            <h5>1.開啟旅圖地圖</h5>
            <p>點擊下方按鈕前往「旅圖」，找到「長照山谷」並開啟長照任務。</p>
            <h5>2.實踐兩次長照任務</h5>
            <p>任選「長照機構」或「親友支援」任務，並完成兩次!</p>
            <p>可獲得【寵物專屬玩具道具卡】，並自動更新紀錄表中的關卡完成度 % 數！</p>
            <h5>🔔 權限開啟提醒</h5>
            <p>若抽中【導航任務】，需先開啟手機定位功能（用於感應是否抵達指定範圍）。</p>
            <button className={s.go} onClick={() => nav('/s/valley/2-1')}>前往長照森林地圖 ↗</button>
          </div>
        </TaskSheet>
      )}
      {open === 'm2' && (
        <TaskSheet onClose={() => setOpen(null)}>
          <div className={s.pop}>
            <h4>查看背包的經驗卡1張</h4>
            <h5>1.開啟背包</h5>
            <p>點擊下方按鈕前往「背包」。</p>
            <h5>2.打開經驗卡片</h5>
            <p>任選一張你蒐集到的「經驗卡」，即可完成當日限定任務!</p>
            <p>可獲得【雙重經驗卡】，讓你一次看到多個飼主的經驗~</p>
            <button className={s.go} onClick={() => nav('/bag')}>前往背包 ↗</button>
          </div>
        </TaskSheet>
      )}
      <BottomNav />
    </div>
  )
}

const WEEKDAY = '日一二三四五六'
const ym = (at: string) => at.slice(0, 7)
const shiftYm = (v: string, n: number) => { const [y, m] = v.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` }
const dayLabel = (at: string) => { const [y, m, d] = at.split('-').map(Number); return `${String(m).padStart(2, '0')}.${String(d).padStart(2, '0')}(${WEEKDAY[new Date(y, m - 1, d).getDay()]})` }

/** 完整規劃：以「年/月」切換看每個月去過的地點；每天顯示「日期(星期)＋當時輸入的關鍵字」，下面接該日去過的機構卡片 */
export function JourneyPlan() {
  const nav = useNavigate()
  const { visits } = useVisits()
  const [settings] = useSettings()
  const [toast, setToast] = useState('')
  const now = new Date(); const curYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const months = useMemo(() => visits.map((x) => ym(x.at)).sort(), [visits])
  const minYm = months[0] ?? curYm
  const maxYm = months.length && months[months.length - 1] > curYm ? months[months.length - 1] : curYm
  const latest = months.length ? months[months.length - 1] : curYm
  const [cur, setCur] = useState(latest)
  const list = visits.filter((x) => ym(x.at) === cur).sort((a, b) => a.at.localeCompare(b.at))
  // 同一天、同一個關鍵字的機構放在同一組
  const groups = list.reduce<{ key: string; at: string; keyword?: string; items: Visit[] }[]>((acc, x) => {
    const key = `${x.at}|${x.keyword ?? ''}`; const g = acc.find((y) => y.key === key)
    if (g) g.items.push(x); else acc.push({ key, at: x.at, keyword: x.keyword, items: [x] })
    return acc
  }, [])
  const [yy, mm] = cur.split('-')
  return (
    <div className="scroll" style={{ background: '#f4f4f4' }}>
      <TopBar title="旅程紀錄" />
      <div className={s.months}>
        <button onClick={() => setCur(shiftYm(cur, -1))} disabled={cur <= minYm} aria-label="往前一個月"><ChevronDownIcon width={22} height={22} style={{ transform: 'rotate(90deg)' }} /></button>
        <div className={s.mPill}>{yy}年{Number(mm)}月</div>
        <button onClick={() => setCur(shiftYm(cur, 1))} disabled={cur >= maxYm} aria-label="往後一個月"><ChevronDownIcon width={22} height={22} style={{ transform: 'rotate(-90deg)' }} /></button>
      </div>
      <div className={s.plan}>
        {groups.length === 0 && <p className={s.empty}>這個月還沒有去過的地點。</p>}
        {groups.map((g) => (
          <section key={g.key} className={s.day}>
            <div className={s.dayHead}><span>{dayLabel(g.at)}</span><span>{g.keyword}</span>{g.items[0].theme !== 'forest' && <em>{THEME_NAME[g.items[0].theme]}</em>}</div>
            {g.items.map((x) => (
              <div key={x.id} className={s.place}>
                <b>{x.name}</b>
                {LINK[x.theme] && <u>{LINK[x.theme]}</u>}
                {x.summary && <><small>{x.label ?? '備註'}</small><p>{x.summary}</p></>}
                {!x.summary && x.address && <><small>地址</small><p>{x.address}</p></>}
              </div>
            ))}
          </section>
        ))}
        {visits.length > 0 && <button className={s.export} onClick={() => setToast(`已匯出（${settings.exportFmt.includes('PDF') ? 'PDF' : 'JPG'}・示意）`)}>匯出計畫表</button>}
      </div>
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
      <BottomNav />
    </div>
  )
}
