import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { EXP_CATALOG, PROP_CATALOG, areaOf, themeName, useBag, useProfile, useSettings, useVisits, type ThemeId } from '../data/game'
import { useSeen } from '../state/progress'
import usePhoneHeight from '../components/usePhoneHeight'
import Loading from '../components/Loading'
import { BackIcon } from '../components/Icons'
import BottomNav from '../components/BottomNav'
import mapImg from '../assets/nav/map.jpg'
import clinicImg from '../assets/nav/clinic.jpg'
import modesImg from '../assets/nav/icons.svg'
import f1 from '../assets/home/forest-1.svg'
import f2 from '../assets/home/forest-2.svg'
import f3 from '../assets/home/forest-3.svg'
import f4 from '../assets/home/forest-4.svg'
import valley from '../assets/home/valley.svg'
import garden from '../assets/home/garden.svg'
import harbor from '../assets/home/harbor.svg'
import hollow from '../assets/home/hollow.svg'
import s from './Navigate.module.css'

export interface NavTarget {
  name: string; address?: string; theme?: ThemeId; label?: string; summary?: string; photo?: string
  /** 使用者當時查詢的地區關鍵字（旅程紀錄顯示在日期旁） */
  keyword?: string
  /** 完成任務後要回到哪裡（機構修改頁、資源詳情頁…）；沒有就回上一頁 */
  returnTo?: { path: string; state?: unknown; label?: string }
}

// ───────── 地圖世界與相機 ─────────
// 世界座標＝Figma 地圖 frame 座標（390×613）。地圖圖片以 403×695 鋪滿，上緣在 y=-41。
const MAP_W = 403, MAP_H = 695, MAP_TOP = -41
const PIN = { x: 221, y: 241 }                      // 圖釘尖端（地圖上的目的地）
const PATH: [number, number][] = [[268, 479], [268, 262], [221, 252], [221, 248]]   // dot 行進路線（沿道路）
const SEG = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1]))
const LEN = SEG.reduce((a, b) => a + b, 0)
const DURATION = 18000                              // 起點→抵達約 18 秒
const ARRIVE_M = 10                                 // 距離 <10 公尺判定抵達
const FAR = 52                                      // 「過程」畫面：剩 52px 時約 50 公尺

const pointAt = (p: number): [number, number] => {
  let d = Math.min(1, Math.max(0, p)) * LEN
  for (let i = 0; i < SEG.length; i++) {
    if (d <= SEG[i] || i === SEG.length - 1) { const t = SEG[i] ? Math.min(1, d / SEG[i]) : 1; return [PATH[i][0] + (PATH[i + 1][0] - PATH[i][0]) * t, PATH[i][1] + (PATH[i + 1][1] - PATH[i][1]) * t] }
    d -= SEG[i]
  }
  return PATH[PATH.length - 1]
}
/** 進度 p（0~1）→ 距離（公尺）：起點 2300m，剩 52px 時 50m，之後線性遞減到 0 */
const distMeters = (p: number) => { const r = LEN * (1 - p); return r > FAR ? 50 + 2250 * ((r - FAR) / (LEN - FAR)) : 50 * (r / FAR) }
const fmtDist = (m: number) => (m >= 1000 ? `${(m / 1000).toFixed(1)}|公里` : `${m >= 100 ? Math.round(m / 10) * 10 : Math.max(1, Math.round(m / 5) * 5)}|公尺`)

const DONE_WORDS: Record<ThemeId, [string, string]> = { forest: ['醫療機構', '醫療'], valley: ['長照機構', '長照'], garden: ['喜歡的地點', '回憶'], harbor: ['禮儀服務機構', '道別'], hollow: ['放鬆地點', '身心'] }
type Stage = 'perm' | 'go' | 'arrived' | 'notify' | 'flip' | 'exp' | 'prop' | 'propDetail' | 'done' | 'loading'

const BACK_ART: Record<ThemeId, ReactNode> = {
  forest: <div className={s.art} style={{ width: 137, height: 131 }}>
    <img src={f1} style={{ left: 0, top: 57, width: 55, height: 74 }} alt="" /><img src={f2} style={{ left: 30, top: 15, width: 69, height: 116 }} alt="" />
    <img src={f3} style={{ left: 58, top: 63, width: 79, height: 65 }} alt="" /><img src={f4} style={{ left: 90, top: 106, width: 24, height: 26 }} alt="" /></div>,
  valley: <img src={valley} width={130} alt="" />, garden: <img src={garden} width={150} alt="" />,
  harbor: <img src={harbor} width={130} alt="" />, hollow: <img src={hollow} width={110} alt="" />,
}

/** 導航任務：起點 → 過程 → 抵達 →（震動）→ 通知卡片 → 翻出經驗卡／道具卡 → 完成任務 → loading → 回原頁 */
export default function Navigate() {
  const nav = useNavigate()
  const loc = useLocation()
  const target: NavTarget = useMemo(() => (loc.state as NavTarget) ?? { name: '寵樂動物醫院', address: '臺北市大安區文昌街89號1樓', theme: 'forest', photo: clinicImg }, [loc.state])
  const theme: ThemeId = target.theme ?? 'forest'
  const { pets } = useProfile()
  const petName = pets.find((p) => !p.memorial)?.name ?? '毛孩'
  const [permSeen, markPerm] = useSeen('nav:perm')
  const [stage, setStage] = useState<Stage>(permSeen ? 'go' : 'perm')
  const [settings] = useSettings()
  const { addCard, addProp } = useBag()
  const { addVisit } = useVisits()
  const ph = usePhoneHeight()
  const vw = 390
  // 地圖可視高度：設計稿 606（手機 844）；高度不足時縮短，讓下方資訊面板留在底部導覽上方
  const mapH = Math.round(Math.min(620, Math.max(280, ph - 226)))   // Figma：地圖 613＋資訊區 226（含底部導覽重疊）
  const k = mapH / 613
  const [elapsed, setElapsed] = useState(0)
  const [arriveP, setArriveP] = useState<number | null>(null)   // 抵達後 dot 固定在終點
  const [kind, setKind] = useState<'exp' | 'prop'>('exp')
  const [read, setRead] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [focus, setFocus] = useState(false)                     // 抵達後鏡頭拉近到圖釘
  const [shake, setShake] = useState(false)
  const recorded = useRef(false)

  const p = arriveP ?? Math.min(1, elapsed / DURATION)
  const [dx, dy] = pointAt(p)
  const meters = arriveP != null ? 0 : distMeters(p)

  // 行進模擬：每 100ms 前進；距離 <10 公尺即判定抵達
  useEffect(() => {
    if (stage !== 'go') return
    const t = setInterval(() => setElapsed((e) => e + 100), 100)
    return () => clearInterval(t)
  }, [stage])
  useEffect(() => { if (stage === 'go' && distMeters(Math.min(1, elapsed / DURATION)) < ARRIVE_M) arrive() }, [elapsed, stage]) // eslint-disable-line

  const arrive = () => {
    if (!recorded.current) {
      recorded.current = true
      addVisit({ theme, name: target.name, address: target.address, label: target.label, summary: target.summary, keyword: target.keyword || areaOf(target.address) })
    }
    setKind(Math.random() < 0.5 ? 'exp' : 'prop')
    setArriveP(1); setFocus(true); setStage('arrived')
    if (settings.vibrate) navigator.vibrate?.([200, 100, 200])   // iPhone Safari 不支援網頁震動，改靠卡片抖動回饋
  }
  // 抵達後稍等一下，通知卡片彈出
  useEffect(() => {
    if (stage !== 'arrived') return
    const t = setTimeout(() => { setStage('notify'); setShake(true); setTimeout(() => setShake(false), 700) }, 1400)
    return () => clearTimeout(t)
  }, [stage])
  // loading 結束 → 回到原頁
  useEffect(() => {
    if (stage !== 'loading') return
    const t = setTimeout(() => {
      const r = target.returnTo
      if (r) nav(r.path, { replace: true, state: r.state }); else nav(-1)
    }, 2400)
    return () => clearTimeout(t)
  }, [stage]) // eslint-disable-line

  const exp = EXP_CATALOG[theme], prop = PROP_CATALOG[theme]
  const flipThen = (next: Stage) => { setStage('flip'); setTimeout(() => setStage(next), 380) }
  const openCard = () => { if (kind === 'prop') addProp(prop); flipThen(kind) }
  const dimmed = !['perm', 'go', 'arrived'].includes(stage)
  const fullScreenDim = stage === 'done' || stage === 'loading'

  // 相機：鏡頭中心 (cx,cy)＋縮放 z；圖釘與 dot 都畫在地圖圖層上，所以縮放時會跟著地圖移動
  const z = focus ? Math.max(1.5, zoom) : zoom
  let cx = focus ? PIN.x - (216 - vw / 2) / z : 195
  let cy = focus ? PIN.y - (0.53 * mapH - mapH / 2) / z : (mapH >= 590 ? mapH / 2 : 323)
  cx = Math.min(MAP_W - vw / (2 * z), Math.max(vw / (2 * z), cx))
  cy = Math.min(MAP_TOP + MAP_H - mapH / (2 * z), Math.max(MAP_TOP + mapH / (2 * z), cy))
  const tx = vw / 2 - cx * z, ty = mapH / 2 - (cy - MAP_TOP) * z
  const [distNum, distUnit] = fmtDist(meters).split('|')

  return (
    <div className={s.root} style={{ ['--mh' as string]: `${mapH}px`, ['--k' as string]: k }}>
      <div className={s.mapClip}>
        <div className={s.world} style={{ width: MAP_W, height: MAP_H, backgroundImage: `url(${mapImg})`, transform: `translate(${tx}px, ${ty}px) scale(${z})` }}>
          <div className={`${s.pin} ${dimmed ? s.hide : ''}`} style={{ left: PIN.x - 56, top: PIN.y - MAP_TOP - 97 }}><span><img src={target.photo ?? clinicImg} alt="" /></span></div>
          <div className={`${s.me} ${arriveP != null ? s.meArrive : ''} ${dimmed ? s.hide : ''}`} style={{ left: dx - 34.5, top: dy - MAP_TOP - 24 }}><i /></div>
        </div>
      </div>
      {dimmed && !fullScreenDim && <div className={s.dim} />}
      {fullScreenDim && <div className={s.fullBg} style={{ backgroundImage: `url(${mapImg})` }}><div className={s.fullShade} /></div>}
      {!fullScreenDim && (
        <div className={s.zoom}>
          <button onClick={() => { setFocus(false); setZoom((v) => Math.min(1.6, +((focus ? Math.max(1.5, v) : v) + 0.2).toFixed(1))) }} aria-label="放大">＋</button>
          <button onClick={() => { setFocus(false); setZoom((v) => Math.max(1, +((focus ? Math.max(1.5, v) : v) - 0.2).toFixed(1))) }} aria-label="縮小">－</button>
        </div>
      )}
      {stage === 'go' && <button className={s.sim} onClick={() => setElapsed(DURATION * 0.985)}>快轉到抵達（展示用）</button>}
      {!fullScreenDim && <button className={s.back} onClick={() => nav(-1)} aria-label="返回"><BackIcon width={26} height={26} /></button>}

      {/* 下方資訊面板 */}
      {!fullScreenDim && (
        <div className={s.panel}>
          <h2>{target.name}</h2>
          <p>{target.address ?? ''}</p>
          {stage === 'go' || stage === 'perm' ? (
            <>
              <div className={s.pill}>
                <span className={s.dist}><em>距離我:</em><b>{distNum}</b><em>{distUnit}</em></span>
                <img className={s.modes} src={modesImg} alt="步行、單車、公車" />
              </div>
            </>
          ) : (
            <div className={`${s.pill} ${s.arrived}`}>已抵達</div>
          )}
        </div>
      )}

      {/* 藍芽／定位提示（第一次） */}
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

      {/* 通知卡片：卡背（點一下翻開） */}
      {(stage === 'notify' || stage === 'flip') && (
        <div className={s.stageBox}>
          <h2 className={s.unlockTitle}>{kind === 'exp' ? '你解鎖了一張經驗卡!' : '你獲得了一個新道具!'}</h2>
          <button className={`${s.flipCard} ${stage === 'flip' ? s.flipping : ''} ${shake ? s.shake : ''}`} onClick={() => stage === 'notify' && openCard()} aria-label="翻開卡片">
            <span className={s.backFace}>{BACK_ART[theme]}</span>
          </button>
          <div className={s.hintPill}>輕觸卡牌，和{petName}一起翻開</div>
        </div>
      )}

      {/* 經驗卡 */}
      {stage === 'exp' && (
        <div className={s.stageBox} style={{ paddingTop: 0 }}>
          <div className={`${s.front} ${s.flipIn}`}>
            <img className={s.frontImg} src={exp.img} alt="" />
            <div className={s.author}><span className={s.ava} /><div><b>{exp.owner}</b><small>{exp.petInfo}</small></div></div>
            {!read ? (
              <>
                <p className={s.tags}>{exp.tags}</p>
                <p className={s.body}>{exp.excerpt}</p>
                <div className={s.actions}>
                  <button onClick={() => setRead(true)}>閱讀完整內容</button>
                  <button onClick={() => { addCard(exp); setStage('done') }}>收進背包</button>
                </div>
              </>
            ) : (
              <div className={s.full}>
                <p className={s.tags}><b>{exp.tags}</b></p>
                <p className={s.body}>{exp.excerpt}</p>
                {exp.questions?.map((q, i) => <div key={i}><h4>{q.q}</h4><p className={s.body}>{q.a}</p></div>)}
                {exp.tip && <><h4>飼主小提醒</h4><p className={s.body}>{exp.tip}</p></>}
                <p className={s.disc}>免責聲明：內容為飼主個人經驗分享，僅供參考，無法取代獸醫師的診斷。</p>
                <div className={s.actions}><button onClick={() => { addCard(exp); setStage('done') }}>收進背包</button></div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 道具卡 */}
      {stage === 'prop' && (
        <div className={s.stageBox} style={{ paddingTop: `calc(100px * var(--k, 1))` }}>
          <h2 className={s.unlockTitle}>你獲得了一個新道具!</h2>
          <img className={`${s.propImg} ${s.flipIn}`} src={prop.img} alt={prop.name} />
          <button className={s.know} onClick={() => setStage('propDetail')}>認識道具</button>
        </div>
      )}
      {stage === 'propDetail' && (
        <div className={s.overlay} onClick={() => setStage('done')}>
          <div className={s.propCard} onClick={(e) => e.stopPropagation()}>
            <div className={s.cardTop}><span className={s.cat}>{prop.category}</span>
              <button onClick={() => setStage('done')} aria-label="關閉">✕</button></div>
            <img src={prop.img} alt="" />
            <p className={s.tags}>{prop.tags}</p>
            <h4>適用情境：</h4><p className={s.body}>{prop.fit}</p>
            <h4>器材小知識：</h4><p className={s.body}>{prop.know}</p>
            {prop.faq && <><h4>常見問題</h4><h5>{prop.faq.q}</h5><p className={s.body}>{prop.faq.a}</p></>}
            <p className={s.disc}>已收進背包・目前在「{themeName(theme)}」道具欄</p>
          </div>
        </div>
      )}

      {/* 完成任務提示視窗（點一下 → loading → 回原頁） */}
      {stage === 'done' && (
        <div className={s.doneWrap} onClick={() => setStage('loading')} role="dialog" aria-label="完成任務">
          <div className={s.doneCard}>
            <h3>完成任務!</h3>
            <p>你完成一趟{DONE_WORDS[theme][0]}的探索!相信對寵物的{DONE_WORDS[theme][1]}規劃有更多想法了!試著把計劃表填的越詳細越好!</p>
            <small>點一下{target.returnTo?.label ? `回到「${target.returnTo.label}」` : '返回'}</small>
          </div>
        </div>
      )}
      {stage === 'loading' && <div className={s.loadingWrap}><Loading tone="light" /></div>}
      <BottomNav />
    </div>
  )
}
