import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { EXP_CATALOG, PROP_CATALOG, themeName, useBag, useProfile, useSettings, useVisits, type ThemeId } from '../data/game'
import { useSeen } from '../state/progress'
import usePhoneHeight from '../components/usePhoneHeight'
import { BackIcon } from '../components/Icons'
import BottomNav from '../components/BottomNav'
import mapImg from '../assets/nav/map.jpg'
import clinicImg from '../assets/nav/clinic.jpg'
import f1 from '../assets/home/forest-1.svg'
import f2 from '../assets/home/forest-2.svg'
import f3 from '../assets/home/forest-3.svg'
import f4 from '../assets/home/forest-4.svg'
import valley from '../assets/home/valley.svg'
import garden from '../assets/home/garden.svg'
import harbor from '../assets/home/harbor.svg'
import hollow from '../assets/home/hollow.svg'
import s from './Navigate.module.css'

export interface NavTarget { name: string; address?: string; theme?: ThemeId; label?: string; summary?: string; photo?: string }
const PIN_X = 227                 // 圖釘尖端 x（縮放時以此為中心，圖釘永遠對在目的地上）
const ARRIVE_KM = 0.05            // ≤50 公尺判定抵達
const fmtDist = (km: number) => (km >= 1 ? `${km.toFixed(1)} 公里` : `${Math.max(50, Math.round(km * 1000))} 公尺`)
type Stage = 'pet' | 'perm' | 'go' | 'unlock' | 'flipped' | 'prop' | 'propDetail'

const BACK_ART: Record<ThemeId, ReactNode> = {
  forest: <div className={s.art} style={{ width: 137, height: 131 }}>
    <img src={f1} style={{ left: 0, top: 57, width: 55, height: 74 }} alt="" /><img src={f2} style={{ left: 30, top: 15, width: 69, height: 116 }} alt="" />
    <img src={f3} style={{ left: 58, top: 63, width: 79, height: 65 }} alt="" /><img src={f4} style={{ left: 90, top: 106, width: 24, height: 26 }} alt="" /></div>,
  valley: <img src={valley} width={130} alt="" />, garden: <img src={garden} width={150} alt="" />,
  harbor: <img src={harbor} width={130} alt="" />, hollow: <img src={hollow} width={110} alt="" />,
}

/** 導航任務：選陪同寵物 → 開啟定位/藍芽 → 導航中 → 抵達 → 翻卡 → 收進背包 → 道具卡 */
export default function Navigate() {
  const nav = useNavigate()
  const loc = useLocation()
  const target: NavTarget = useMemo(() => (loc.state as NavTarget) ?? { name: '寵樂動物醫院', address: '臺北市大安區文昌街89號1樓', theme: 'forest', photo: clinicImg }, [loc.state])
  const theme: ThemeId = target.theme ?? 'forest'
  const { pets } = useProfile()
  const live = pets.filter((p) => !p.memorial)
  const [petId, setPetId] = useState(live[0]?.id ?? '')
  const pet = live.find((p) => p.id === petId) ?? live[0]
  const [permSeen, markPerm] = useSeen('nav:perm')
  const [stage, setStage] = useState<Stage>(live.length > 1 ? 'pet' : permSeen ? 'go' : 'perm')
  const [dist, setDist] = useState(2.3)
  const [settings] = useSettings()
  const near = dist <= ARRIVE_KM
  const [zoom, setZoom] = useState(1)
  const ph = usePhoneHeight()
  // 設計稿地圖高 606（手機 844）；可視高度不足（iPhone Safari 約 664）時地圖縮短，讓下方資訊面板留在底部導覽上方
  const mapH = Math.round(Math.min(606, Math.max(280, ph - 260)))
  const k = mapH / 606
  const pinTipY = Math.round(189 * k) + 106
  const [flip, setFlip] = useState(false)
  const [read, setRead] = useState(false)
  const { addCard, addProp } = useBag()
  const { addVisit } = useVisits()
  const recorded = useRef(false)

  // 距離隨時間縮短（模擬走近）；到 50 公尺時出現可點擊的「已抵達」按鈕並震動提示
  useEffect(() => {
    if (stage !== 'go') return
    const t = setInterval(() => setDist((d) => (d > ARRIVE_KM ? Math.max(ARRIVE_KM, +(d - 0.18).toFixed(2)) : d)), 900)
    return () => clearInterval(t)
  }, [stage])
  useEffect(() => { if (stage === 'go' && near && settings.vibrate) navigator.vibrate?.([120, 60, 120]) }, [stage, near]) // eslint-disable-line

  const arrive = () => {
    setDist(ARRIVE_KM)
    if (!recorded.current) {
      recorded.current = true
      addVisit({ theme, name: target.name, address: target.address, label: target.label, summary: target.summary })
    }
    setStage('unlock')
  }
  const exp = EXP_CATALOG[theme], prop = PROP_CATALOG[theme]
  const mapMode = stage === 'go' || stage === 'pet' || stage === 'perm'
  const dim = stage === 'unlock' || stage === 'flipped' || stage === 'prop' || stage === 'propDetail'
  const dots = near ? 3 : dist > 1.5 ? 1 : 2

  return (
    <div className={s.root} style={{ ['--mh' as string]: `${mapH}px`, ['--k' as string]: k }}>
      <div className={s.mapClip}>
        <div className={s.map} style={{ backgroundImage: `url(${mapImg})`, transform: `scale(${zoom})`, transformOrigin: `${PIN_X}px ${pinTipY}px` }}>
          {mapMode && (
            <>
              <div className={s.pin} style={{ transform: `scale(${1 / zoom})` }}><img src={target.photo ?? clinicImg} alt="" /></div>
              <div className={s.me} style={{ transform: `scale(${1 / zoom})` }}><i /></div>
            </>
          )}
        </div>
      </div>
      {dim && <div className={s.dim} />}
      <button className={s.back} onClick={() => nav(-1)} aria-label="返回"><BackIcon width={26} height={26} /></button>
      {mapMode && (
        <div className={s.zoom}>
          <button onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.2).toFixed(1)))} aria-label="放大">＋</button>
          <button onClick={() => setZoom((z) => Math.max(1, +(z - 0.2).toFixed(1)))} aria-label="縮小">－</button>
        </div>
      )}

      {/* 下方資訊面板 */}
      <div className={s.panel}>
        <h2>{target.name}</h2>
        <p>{target.address ?? ''}</p>
        {stage === 'go' ? (
          <>
            {near ? (
              <button className={s.arriveBtn} onClick={arrive}><i className={s.ripple} />已抵達！點擊領取</button>
            ) : (
              <div className={s.pill}><span>距離我: {fmtDist(dist)}</span><span className={s.dots}>{[1, 2, 3].map((n) => <i key={n} className={n <= dots ? s.dotOn : ''} />)}</span></div>
            )}
            {!near && <button className={s.sim} onClick={arrive}>模擬抵達（展示用）</button>}
          </>
        ) : stage === 'unlock' || stage === 'flipped' || stage === 'prop' || stage === 'propDetail' ? (
          <div className={`${s.pill} ${s.arrived}`}>已抵達</div>
        ) : null}
      </div>

      {/* 選擇陪同寵物 */}
      {stage === 'pet' && (
        <div className={s.sheet}>
          <i className={s.grab} />
          <h3>選擇陪同寵物</h3>
          <p className={s.sub}>今天要和哪位毛孩一起出發？</p>
          <div className={s.pets}>
            {live.map((p) => (
              <button key={p.id} className={`${s.petBtn} ${p.id === pet?.id ? s.petOn : ''}`} onClick={() => setPetId(p.id)}>
                <span className={s.avatar}>{p.photo ? <img src={p.photo} alt="" /> : p.name.slice(0, 1)}</span>{p.name}
              </button>
            ))}
          </div>
          <button className={s.dark} onClick={() => setStage(permSeen ? 'go' : 'perm')}>出發</button>
        </div>
      )}

      {/* 藍芽／定位提示 */}
      {stage === 'perm' && (
        <div className={s.sheet}>
          <i className={s.grab} />
          <div className={s.bt}>ᛒ</div>
          <h3>需要開啟藍芽與定位</h3>
          <div className={s.why}>為什麼需要：</div>
          <p className={s.line}><b>定位</b>計算目的地的方向與剩餘距離</p>
          <p className={s.line}><b>藍芽</b>接近時感應活動點，自動確認抵達</p>
          <p className={s.small}>只在活動進行時使用，結束後自動停止。</p>
          <button className={s.dark} onClick={() => { markPerm(); setStage('go') }}>前往設定開啟</button>
          <button className={s.later} onClick={() => { markPerm(); setStage('go') }}>稍後再說</button>
        </div>
      )}

      {/* 抵達：翻開經驗卡 */}
      {(stage === 'unlock' || stage === 'flipped') && (
        <div className={s.stageBox}>
          {stage === 'unlock' ? (
            <>
              <h2 className={s.unlockTitle}>你解鎖了一張經驗卡!</h2>
              <button className={`${s.flipCard} ${flip ? s.flipped : ''}`} onClick={() => { setFlip(true); setTimeout(() => setStage('flipped'), 450) }} aria-label="翻開卡片">
                <span className={s.backFace}>{BACK_ART[theme]}</span>
              </button>
              <div className={s.hintPill}>輕觸卡牌，和{pet?.name ?? '毛孩'}一起翻開</div>
            </>
          ) : (
            <div className={s.front}>
              <img className={s.frontImg} src={exp.img} alt="" />
              <div className={s.author}><span className={s.ava} /><div><b>{exp.owner}</b><small>{exp.petInfo}</small></div></div>
              {!read ? (
                <>
                  <p className={s.tags}>{exp.tags}</p>
                  <p className={s.body}>{exp.excerpt}</p>
                  <div className={s.actions}>
                    <button onClick={() => setRead(true)}>閱讀完整內容</button>
                    <button onClick={() => { addCard(exp); setStage('prop') }}>收進背包</button>
                  </div>
                </>
              ) : (
                <div className={s.full}>
                  <p className={s.tags}><b>{exp.tags}</b></p>
                  <p className={s.body}>{exp.excerpt}</p>
                  {exp.questions?.map((q, i) => <div key={i}><h4>{q.q}</h4><p className={s.body}>{q.a}</p></div>)}
                  {exp.tip && <><h4>飼主小提醒</h4><p className={s.body}>{exp.tip}</p></>}
                  <p className={s.disc}>免責聲明：內容為飼主個人經驗分享，僅供參考，無法取代獸醫師的診斷。</p>
                  <div className={s.actions}><button onClick={() => { addCard(exp); setStage('prop') }}>收進背包</button></div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 道具卡 */}
      {stage === 'prop' && (
        <div className={s.stageBox} style={{ paddingTop: 70 }}>
          <small className={s.propSmall}>已抵達</small>
          <h2 className={s.unlockTitle} style={{ marginTop: 4 }}>你獲得了一個道具!</h2>
          <img className={s.propImg} src={prop.img} alt={prop.name} />
          <button className={s.know} onClick={() => setStage('propDetail')}>認識道具</button>
        </div>
      )}
      {stage === 'propDetail' && (
        <div className={s.overlay} onClick={() => { addProp(prop); nav(-1) }}>
          <div className={s.propCard} onClick={(e) => e.stopPropagation()}>
            <div className={s.cardTop}><span className={s.cat}>{prop.category}</span>
              <button onClick={() => { addProp(prop); nav(-1) }} aria-label="關閉">✕</button></div>
            <img src={prop.img} alt="" />
            <p className={s.tags}>{prop.tags}</p>
            <h4>適用情境：</h4><p className={s.body}>{prop.fit}</p>
            <h4>器材小知識：</h4><p className={s.body}>{prop.know}</p>
            {prop.faq && <><h4>常見問題</h4><h5>{prop.faq.q}</h5><p className={s.body}>{prop.faq.a}</p></>}
            <p className={s.disc}>已收進背包・目前在「{themeName(theme)}」道具欄</p>
          </div>
        </div>
      )}
      <BottomNav />
    </div>
  )
}
