import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { THEMES, THEME_BLURB, TOTAL_POINTS, themeName, useVisits, type ThemeId } from '../data/game'
import { useSettings } from '../data/game'
import TopBar from '../components/TopBar'
import BottomNav from '../components/BottomNav'
import Modal from '../components/Modal'
import Toast from '../components/Toast'
import s from './Journey.module.css'

const MISSIONS = [
  { id: 'm1', range: '10/1-10/12', title: '完成 2 次動物長照任務', desc: '可到長照山谷查看新任務，並選定自己…', emoji: '🥣', theme: 'valley' as ThemeId },
  { id: 'm2', range: '11/7 當日限定', title: '查看一區域的計劃表', desc: '點選小旅途中的一區域，即可知道目前…', emoji: '🪇', theme: 'forest' as ThemeId },
]
const LINK: Partial<Record<ThemeId, string>> = { forest: '農業部全國獸醫師執業、診療機構開業查詢↗', valley: '農業部合法寵物業者名單↗' }

export default function Journey() {
  const nav = useNavigate()
  const { visits } = useVisits()
  const [open, setOpen] = useState<string | null>(null)
  const done = (t: ThemeId) => visits.filter((v) => v.theme === t).length
  const ranked = [...THEMES].sort((a, b) => done(b.id) - done(a.id)).slice(0, 3)
  return (
    <div className="scroll" style={{ background: '#f4f4f4' }}>
      <TopBar title="旅程紀錄" onBack={() => nav('/')} />
      <div className={s.page}>
        <div className={s.head}><h2>目前達成進度</h2><button onClick={() => nav('/journey/plan')}>完整規劃</button></div>
        <div className={s.card}>
          {ranked.map((t, i) => {
            const pct = Math.min(100, Math.round((done(t.id) / TOTAL_POINTS[t.id]) * 100))
            return (
              <div key={t.id} className={s.row}>
                <h3>NO.{i + 1}　{t.name}<small>{done(t.id)} / {TOTAL_POINTS[t.id]}</small></h3>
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
        <Modal onClose={() => setOpen(null)} width={313} plain>
          <button className={s.x} onClick={() => setOpen(null)} aria-label="關閉">✕</button>
          <div className={s.pop}>
            <h4>完成 2 次動物長照任務</h4>
            <h5>1.開啟旅途地圖</h5>
            <p>點擊下方按鈕前往「旅途地圖」，找到「長照山谷」並選擇旁邊任一按鈕開啟長照任務。</p>
            <h5>2.依照指示完成互動</h5>
            <p>系統將指派一項輕量任務（例如：定點散步探索解鎖故事卡牌，或拍下毛孩日常瞬間記錄陪伴點滴）。</p>
            <p className={s.tiny}>實際內容依操作者而有不同。</p>
            <p>累積集點領獎勵： 合計完成 2 次長照任務，即可獲得【寵物專屬玩具道具集點卡】，並自動更新紀錄表中的關卡完成度 % 數！</p>
            <h5>🔔 權限開啟提醒</h5>
            <p>若抽中【定點探索任務】，需先開啟手機 GPS 定位功能（僅用於感應是否抵達指定範圍，沒有複雜路線導航，也不會記錄移動軌跡）。</p>
            <p>若抽中【日常回憶任務】，則需允許開啟相機權限，為毛孩留下一張紀念照片。</p>
            <button className={s.go} onClick={() => nav('/s/valley/2-1')}>前往長照山谷地圖 ↗</button>
          </div>
        </Modal>
      )}
      {open === 'm2' && (
        <Modal onClose={() => setOpen(null)} width={313} plain>
          <button className={s.x} onClick={() => setOpen(null)} aria-label="關閉">✕</button>
          <div className={s.pop}>
            <h4>查看一區域的計劃表</h4>
            <h5>11/7 當日限定</h5>
            <p>點選小旅途中的任一區域，進入細項後查看你已經整理好的計劃表，確認接下來要準備的事。</p>
            <p>當日完成即可獲得【限定紀念小物】。</p>
            <button className={s.go} onClick={() => nav('/')}>前往旅途地圖 ↗</button>
          </div>
        </Modal>
      )}
      <BottomNav />
    </div>
  )
}

export function JourneyPlan() {
  const nav = useNavigate()
  const { visits } = useVisits()
  const [settings] = useSettings()
  const [toast, setToast] = useState('')
  const themes = THEMES.filter((t) => visits.some((v) => v.theme === t.id))
  return (
    <div className="scroll" style={{ background: '#f4f4f4' }}>
      <TopBar title="旅程紀錄" />
      <div className={s.plan}>
        {themes.length === 0 && <p className={s.empty}>還沒有去過的地點，到地圖上按「出發看看」開始吧。</p>}
        {themes.map((t) => (
          <section key={t.id}>
            {themes.length > 1 && <h3 className={s.theme}>{t.name}</h3>}
            {visits.filter((v) => v.theme === t.id).map((v) => (
              <div key={v.id} className={s.place}>
                <b>{v.name}</b>
                {LINK[t.id] && <u>{LINK[t.id]}</u>}
                {v.summary && <><small>{v.label ?? '備註'}</small><p>{v.summary}</p></>}
                {!v.summary && v.address && <><small>地址</small><p>{v.address}</p></>}
              </div>
            ))}
          </section>
        ))}
        {themes.length > 0 && <button className={s.export} onClick={() => setToast(`已匯出（${settings.exportFmt.includes('PDF') ? 'PDF' : 'JPG'}・示意）`)}>匯出計畫表</button>}
        <button className={s.link} onClick={() => nav('/journey')}>返回旅程紀錄</button>
      </div>
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
      <BottomNav />
    </div>
  )
}
export { themeName }
