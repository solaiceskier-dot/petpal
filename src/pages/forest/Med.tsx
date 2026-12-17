import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { uid } from '../../data/storage'
import medBack from '../../assets/v2/cards/med-back.svg'
import careHouse from '../../assets/v2/cards/care-b.svg'
import careBack from '../../assets/v2/cards/care-a.svg'
import { useSeen } from '../../state/progress'
import { host } from '../../components/portal'
import TopBar from '../../components/TopBar'
import BottomNav from '../../components/BottomNav'
import Toast from '../../components/Toast'
import Loading from '../../components/Loading'
import { BackIcon, PlusCircleIcon, SearchIcon, SmallPlusCircleIcon, CheckIcon } from '../../components/Icons'
import SortableList from '../../components/SortableList'
import useLeaveGuard from '../../components/useLeaveGuard'
import PetSwitch from './PetSwitch'
import { awardProp, CATALOG, peekProp } from '../props/catalog'
import medKit from '../../assets/v2/med/kit.svg'
import { AREAS, fakeOrgs, resolveOrg, useFlow, useForestPet, usePlans, type Hospital, type Plan } from './data'
import { QUESTIONS, type Rec } from '../Assessment'
import { useStored } from '../../data/storage'
import s from './forest.module.css'

const Ico = ({ d, size = 16 }: { d: string; size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
const PhoneI = () => <Ico d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
const NavI = () => <Ico d="M3 11 21 3l-8 18-2-8z" />
const DocI = () => <Ico d="M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6" />
const mapUrl = (name: string, addr: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${name} ${addr}`)}`
const Overlay = ({ children, onClose }: { children: ReactNode; onClose: () => void }) => createPortal(<div className={s.back} onClick={onClose}><div onClick={(e) => e.stopPropagation()} style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>{children}</div></div>, host())
const Shell = ({ title, children, warm = true, onBack, right, noNav, cls = '' }: { title?: string; children: ReactNode; warm?: boolean; onBack?: () => void; right?: ReactNode; noNav?: boolean; cls?: string }) => {
  const kind = useFlow().kind
  return (
    <div className={`${s.page} ${warm ? s.warm : ''} ${kind === 'care' ? s.care : s.med} ${cls}`}><TopBar title={title ?? ''} bg="transparent" onBack={onBack} right={right} />{children}{!noNav && <BottomNav />}</div>
  )
}

/** 輸入文字後先跳出的示意機構卡片（模擬搜尋結果） */
function Suggest({ q, onPick, style }: { q: string; onPick: (h: Hospital) => void; style?: React.CSSProperties }) {
  const { orgs, kind } = useFlow()
  const key = q.trim()
  if (!key) return null
  const hit = orgs.filter((h) => h.name.includes(key) || h.addr.includes(key) || h.tags.some((t) => t.includes(key)))
  const list = hit.length ? hit : kind === 'med' ? fakeOrgs(orgs, key, 3) : orgs.slice(0, 3)
  return (
    <div className={s.sugg} style={style} data-noswipe>
      <small>{hit.length ? `找到 ${hit.length} 間相關院所` : '找不到完全相符的院所，以下是附近的推薦'}</small>
      {list.map((h) => (
        <button key={h.id} onClick={() => onPick(h)}>
          <u>🏥</u><span><b>{h.name}</b><em>★ {h.rating}・{h.hours.split('（')[0]}</em><em>{h.addr}</em></span><i>›</i>
        </button>
      ))}
    </div>
  )
}

// 評估表 7 題 → 長照項目
const CARE_TAG_OF = ['安寧陪伴', '餵食照護', '餵食照護', '清潔護理', '復健與輔具', '日托照顧', '到府照護']

// ───── 醫療規劃主頁 ─────
export function MedHome() {
  const { pet } = useForestPet()
  return <MedHomeInner key={pet?.id} />
}
function MedHomeInner() {
  const nav = useNavigate()
  const f = useFlow(), c = f.copy
  const { pet } = useForestPet()
  const { plans, setPlans } = usePlans(pet?.id ?? 'x')
  const [hintSeen, markHint] = useSeen('med:home:hint')
  const [cat, setCat] = useState('')
  const list = plans.filter((p) => !cat || p.category === cat)
  const cats = f.cats
  const [recs] = useStored<Rec[]>(`forest:assess:${pet?.id}`, [])
  // 長照：依最近一次評估表分數最低的項目，推薦一間對應的機構
  const reco = (() => {
    if (f.kind !== 'care') return null
    const last = [...recs].sort((a, b) => a.date.localeCompare(b.date)).pop()
    if (!last) return null
    let lo = 0; last.scores.forEach((v, k) => { if (v < last.scores[lo]) lo = k })
    const tag = CARE_TAG_OF[lo]
    const org = f.orgs.find((o) => o.tags.includes(tag) && !plans.some((p) => p.hid === o.id))
    return org ? { org, tag, title: QUESTIONS[lo][0], score: last.scores[lo] } : null
  })()
  return (
    <Shell title={c.title} onBack={() => nav('/forest/menu')} right={<PetSwitch />} cls={f.kind === 'med' ? s.medHome : ''}>
      {f.kind === 'med' && !hintSeen && <Overlay onClose={markHint}><div className={s.win} style={{ textAlign: 'center' }}><p style={{ margin: '0 0 14px', lineHeight: '22px', wordBreak: 'normal', lineBreak: 'strict' }}>點按新增醫療規劃，新增熟悉的醫療院所，或是搜尋符合寵物的醫療機構</p><button className={s.btnO} style={{ width: 120, height: 36, margin: '0 auto', fontSize: 14, background: '#f4b880' }} onClick={markHint}>知道了</button></div></Overlay>}
      <div className={s.mHead}><i style={pet?.photo ? { backgroundImage: `url(${pet.photo})` } : undefined} /><div><h1>{pet?.name}的{c.title}</h1><small>已收藏 {plans.length} {c.unit}</small></div></div>
      {<>
      <div className={s.chips} data-noswipe>{cats.map((c) => <button key={c} className={`${s.chip} ${cat === c ? s.on : ''}`} onClick={() => setCat(cat === c ? '' : c)}>{c}</button>)}</div>
      <div style={{ padding: '0 16px', marginBottom: 14 }}><SortableList items={list} gap={14} disabled={!!cat} onChange={(next) => setPlans((all) => (cat ? all : next))} render={(p) => (
        <section className={s.planCard} style={{ margin: 0 }}>
          <h3>{p.name}</h3><small>{p.dist}・{p.hours}{p.doctor && `・${p.doctor}`}</small>
          {p.note && <div className={s.note}>備註：{p.note}</div>}
          <div className={s.acts}>
            <a href={`tel:${p.phone.replace(/-/g, '')}`}><PhoneI />撥打</a>
            <button onClick={() => { window.open(mapUrl(p.name, p.addr), '_blank', 'noopener'); nav(`${f.base}/go/${p.id}`) }}><NavI />導航</button>
            {p.visits > 0 && <button onClick={() => nav(`${f.base}/view/${p.id}`)}><DocI />看紀錄</button>}
          </div>
        </section>
      )} /></div>
      {reco && <>
        <h3 className={s.recH}>依評估推薦・你的附近</h3>
        <section className={s.planCard} style={{ marginBottom: 14 }}>
          <h3>{reco.org.name}<em className={s.fit}>適合{pet?.name}</em></h3><small>{reco.org.dist}・{reco.org.hours}</small>
          <div className={s.note}>推薦原因：評估表「{reco.title}」目前 {reco.score}/10，可以了解{reco.tag}。</div>
          <div className={s.acts}><button onClick={() => nav(`${f.base}/h/${reco.org.id}`)}>看看這間機構</button></div>
        </section>
      </>}
      {list.length === 0 && <p style={{ textAlign: 'center', fontSize: 12, color: '#777' }}>{c.empty}</p>}
      <button className={s.addPlan} onClick={() => nav(`${f.base}/find`)}><SmallPlusCircleIcon />{c.add}</button>
      </>}
    </Shell>
  )
}

// ───── 查找 ─────
export function MedFind() {
  const f = useFlow(), c = f.copy
  const nav = useNavigate()
  const [area, setArea] = useState(AREAS[0])
  const [tags, setTags] = useState<string[]>(['24H 急診', '安寧緩和', '夜間門診'])
  const [pickArea, setPickArea] = useState(false)
  const [kw, setKw] = useState('')
  const search = (near = false) => nav(`${f.base}/map?area=${encodeURIComponent(near ? '目前位置附近' : area)}&tags=${encodeURIComponent(near ? '' : tags.join(','))}&kw=${encodeURIComponent(kw)}`)
  return (
    <Shell warm={false} noNav={false}>
      <label className={s.search} style={{ position: 'absolute', left: 0, right: 0, top: 11, margin: '0 16px 0 56px', zIndex: 8 }}><input value={kw} onChange={(e) => setKw(e.target.value)} placeholder={c.search} onKeyDown={(e) => e.key === 'Enter' && search()} /><SearchIcon width={18} height={18} /></label>
      <div style={{ height: 6 }} />
      {kw.trim() && <Suggest q={kw} onPick={(h) => nav(`${f.base}/h/${h.id}`)} style={{ position: 'absolute', left: 0, right: 0, top: 56, bottom: 0, zIndex: 7, margin: 0, padding: '14px 16px 110px', overflowY: 'auto', background: 'var(--bg)' }} />}
      <div className={s.box}>
        <button className={s.area} onClick={() => setPickArea(true)}><b>地區</b><span>{area} ›</span></button>
        <h4>{c.cond}</h4>
        <div className={s.tags}>{f.tags.map((t) => <button key={t} className={`${s.tag} ${tags.includes(t) ? s.on : ''}`} onClick={() => setTags((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]))}>{t}</button>)}</div>
      </div>
      <div className={s.row2}><button className={s.clr} onClick={() => setTags([])}>清除條件</button><button className={s.ok} onClick={() => search()}>{f.kind === 'med' && <SearchIcon width={16} height={16} />}搜尋</button></div>
      {f.kind !== 'med' && <button className={s.near} onClick={() => search(true)}><i>◎</i><span><b>{c.nearBtn}</b><small>{c.nearSub}</small></span><span>›</span></button>}
      {pickArea && <Overlay onClose={() => setPickArea(false)}><div className={s.win} style={{ padding: 14, maxHeight: 420, overflow: 'auto' }}>
        {AREAS.map((a) => <button key={a} onClick={() => { setArea(a); setPickArea(false) }} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '10px 12px', borderRadius: 10, fontWeight: a === area ? 700 : 400, background: a === area ? '#fbe3cd' : 'none' }}>{a}</button>)}
      </div></Overlay>}
    </Shell>
  )
}

// ───── 模擬 Google 地圖結果 ─────
const MapSvg = () => (
  <svg className="map" viewBox="0 0 375 844" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    <rect width="375" height="844" fill="#ebe4d6" />
    <path d="M300 0h80v330l-60 40-30-60z" fill="#cfe3c4" /><circle cx="332" cy="90" r="14" fill="#b6d6b0" /><circle cx="318" cy="170" r="10" fill="#b6d6b0" />
    <g fill="#f4efe3"><rect x="20" y="130" width="90" height="70" rx="8" /><rect x="130" y="130" width="100" height="70" rx="8" /><rect x="20" y="360" width="90" height="80" rx="8" /><rect x="130" y="230" width="100" height="90" rx="8" /><rect x="250" y="400" width="110" height="80" rx="8" /><rect x="20" y="520" width="90" height="90" rx="8" /><rect x="130" y="520" width="100" height="90" rx="8" /></g>
    <g fill="#fff"><rect x="105" y="0" width="22" height="844" /><rect x="0" y="205" width="375" height="22" /><rect x="0" y="470" width="375" height="22" /><rect x="238" y="0" width="14" height="844" /></g>
    <path d="M0 600c70-30 120 30 200 0s120-30 175 10v34c-60-40-110-10-180 20s-130-30-195 0z" fill="#b9d4e3" />
    <circle cx="190" cy="380" r="20" fill="#cfd8e8" /><circle cx="190" cy="380" r="8" fill="#3d58a8" stroke="#fff" strokeWidth="3" />
  </svg>
)
const Pin = ({ big, c }: { big?: boolean; c: string }) => (
  <svg width="26" height="32" viewBox="0 0 26 32" className={`${s.pin}`} style={big ? { transform: 'scale(1.5)', transformOrigin: 'bottom center' } : undefined}><path d="M13 31C13 31 2 19 2 12a11 11 0 0 1 22 0c0 7-11 19-11 19z" fill={c} /><path d="M10.5 8h5v3.5H19v5h-3.5V20h-5v-3.5H7v-5h3.5z" fill="#fff" /></svg>
)
function MedMapOld() {
  const f = useFlow(), c = f.copy
  const nav = useNavigate()
  const q = new URLSearchParams(useLocation().search)
  const area = q.get('area') || '新北市永和區'
  const tags = (q.get('tags') || '').split(',').filter(Boolean)
  const kw = q.get('kw') || ''
  const list = f.orgs.filter((h) => tags.every((t) => h.tags.includes(t)) && (!kw || h.name.includes(kw)))
  const shown = list.length ? list : f.orgs
  const [idx, setIdx] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const cur = shown[Math.min(idx, shown.length - 1)]
  return (
    <div className={s.mapWrap}>
      <MapSvg />
      <div className={s.mapTop}><button className={s.bk} onClick={() => nav(-1)} aria-label="返回"><BackIcon width={24} height={24} /></button><div className={s.pill}>{area}<SearchIcon width={16} height={16} /></div></div>
      <div className={s.mapChips}><span>✕ {area.slice(0, 3)}</span>{tags.map((t) => <span key={t}>✕ {t}</span>)}</div>
      {shown.map((h) => <div key={h.id} style={{ position: 'absolute', left: `${h.pin[0]}%`, top: `${h.pin[1]}%` }} onClick={() => ref.current?.scrollTo({ left: shown.indexOf(h) * (ref.current.clientWidth - 32), behavior: 'smooth' })}>
        <Pin big={h.id === cur.id} c={h.id === cur.id ? '#f4b880' : '#8a4a1f'} />{h.id === cur.id && <span className={s.pinLabel}>{h.name}</span>}</div>)}
      <div className={s.hcards}>
        <div className={s.hscroll} ref={ref} data-noswipe onScroll={(e) => { const el = e.currentTarget; setIdx(Math.round(el.scrollLeft / Math.max(1, el.clientWidth - 32))) }}>
          {shown.map((h) => (
            <button key={h.id} className={s.hc} onClick={() => nav(`${f.base}/h/${h.id}`)}>
              <span><b>{h.name}</b><small>★ {h.rating}・{h.hours.split('（')[0]}</small><small>{h.addr}</small></span><u>🏥</u>
            </button>
          ))}
        </div>
        <div className={s.dots}>{shown.map((h, i) => <i key={h.id} className={i === idx ? s.on : ''} />)}</div>
      </div>
      <BottomNav />
    </div>
  )
}


// ───── 醫療：地圖＋垂直機構卡片（Figma 醫療規劃-V2） ─────
const PIN_SLOTS: [number, number][] = [[47.7, 64.8], [63.6, 34.5], [12.3, 57.1], [88, 97.9], [84, 70], [30, 36]]
const MedPinSvg = ({ c, plain }: { c: string; plain?: boolean }) => (
  <svg width="30" height="38" viewBox="0 0 30 38" aria-hidden><path d="M15 37C15 37 2 23 2 14a13 13 0 0 1 26 0c0 9-13 23-13 23z" fill={c} /><circle cx="15" cy="14" r="8" fill="#fff" />{plain ? <circle cx="15" cy="14" r="3.5" fill={c} /> : <path d="M15 9.5v9M10.5 14h9" stroke={c} strokeWidth="3" strokeLinecap="round" />}</svg>
)
const MedMapArt = () => (
  <svg viewBox="0 0 302 287" preserveAspectRatio="none" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    <rect width="302" height="287" fill="#e8e0d3" />
    <g fill="#efe7da"><rect x="-10" y="-10" width="82" height="78" rx="10" /><rect x="92" y="-10" width="57" height="78" rx="10" /><rect x="159" y="-10" width="56" height="78" rx="10" /><rect x="235" y="-10" width="80" height="78" rx="10" />
      <rect x="-10" y="89" width="82" height="107" rx="10" /><rect x="92" y="89" width="57" height="107" rx="10" /><rect x="159" y="89" width="56" height="107" rx="10" />
      <rect x="-10" y="214" width="82" height="80" rx="10" /><rect x="92" y="214" width="123" height="80" rx="10" /><rect x="235" y="214" width="80" height="80" rx="10" /></g>
    <g fill="#f7f2ea"><rect x="4" y="8" width="26" height="12" rx="5" /><rect x="104" y="8" width="42" height="14" rx="6" /><rect x="178" y="26" width="40" height="18" rx="6" /><rect x="14" y="112" width="48" height="20" rx="6" /><rect x="22" y="150" width="40" height="30" rx="6" /><rect x="110" y="124" width="26" height="22" rx="6" /></g>
    <g fill="#fff"><rect x="72" y="-10" width="20" height="310" /><rect x="215" y="-10" width="20" height="310" /><rect x="149" y="89" width="10" height="107" /><rect x="-10" y="68" width="330" height="21" /><rect x="-10" y="196" width="330" height="18" /></g>
    <ellipse cx="270" cy="119" rx="52" ry="62" fill="#b9d9a3" /><ellipse cx="284" cy="86" rx="14" ry="8" fill="#a6d3c9" /><ellipse cx="262" cy="150" rx="12" ry="9" fill="#a6d3c9" />
    <path d="M-10 270c60-10 110-6 170 4s100-8 160-14v40H-10z" fill="#bcd3e0" />
    <circle cx="123" cy="270" r="22" fill="#d5d8e0" /><circle cx="123" cy="270" r="8" fill="#3d58a8" stroke="#fff" strokeWidth="3" />
  </svg>
)
function MedMapV2() {
  const f = useFlow(), c = f.copy
  const nav = useNavigate()
  const q = new URLSearchParams(useLocation().search)
  const area = q.get('area') ?? AREAS[0]
  const tags = (q.get('tags') || '').split(',').filter(Boolean)
  const kwq = q.get('kw') || ''
  const [kw, setKw] = useState(kwq)
  const byTag = f.orgs.filter((h) => tags.every((t) => h.tags.includes(t)))
  const hit = kwq ? f.orgs.filter((h) => h.name.includes(kwq) || h.addr.includes(kwq)) : byTag
  const shown: Hospital[] = kwq ? (hit.length ? hit : fakeOrgs(f.orgs, kwq, 6)) : (byTag.length >= 3 ? byTag : [...byTag, ...f.orgs.filter((h) => !byTag.includes(h))])
  const [sel, setSel] = useState('')
  const cur = shown.find((h) => h.id === sel) ?? shown[0]
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})
  const go = (n: { area?: string; tags?: string[]; kw?: string }) => nav(`${f.base}/map?area=${encodeURIComponent(n.area ?? area)}&tags=${encodeURIComponent((n.tags ?? tags).join(','))}&kw=${encodeURIComponent(n.kw ?? kwq)}`, { replace: true })
  const order = [cur, ...shown.filter((h) => h.id !== cur.id)]
  return (
    <Shell warm noNav={false} onBack={() => nav(-1)} cls={s.medMap}>
      <label className={s.search} style={{ position: 'absolute', left: 0, right: 0, top: 11, margin: '0 16px 0 56px', zIndex: 8 }}><input value={kw} onChange={(e) => setKw(e.target.value)} placeholder={c.search} onKeyDown={(e) => e.key === 'Enter' && go({ kw })} /><SearchIcon width={18} height={18} /></label>
      <div className={s.mmChips}>
        {area && <button onClick={() => go({ area: '' })}><CloseX />{area.slice(0, 3)}</button>}
        {tags.map((t) => <button key={t} onClick={() => go({ tags: tags.filter((x) => x !== t) })}><CloseX />{t}</button>)}
        {kwq && <button onClick={() => go({ kw: '' })}><CloseX />{kwq}</button>}
      </div>
      <div className={s.mmMap}>
        <MedMapArt />
        {shown.slice(0, PIN_SLOTS.length).map((h, i) => {
          const on = h.id === cur.id
          const slot = PIN_SLOTS[i % PIN_SLOTS.length]
          return (
            <button key={h.id} className={`${s.mmPin} ${on ? s.on : ''}`} style={{ left: `${slot[0]}%`, top: `${slot[1]}%` }} aria-label={h.name} onClick={() => { setSel(h.id); refs.current[h.id]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }}>
              {on && <span className={s.mmLabel}>{h.name}</span>}<MedPinSvg plain={f.kind === 'care'} c={on ? '#f4b880' : f.kind === 'care' ? '#6f6224' : '#9a5424'} />
            </button>
          )
        })}
      </div>
      <p className={s.mmCount}>符合條件的有{shown.length}筆資料</p>
      <div className={s.mmList}>
        {order.map((h) => (
          <button key={h.id} ref={(el) => { refs.current[h.id] = el }} className={`${s.mmCard} ${h.id === cur.id ? s.on : ''}`} onClick={() => nav(`${f.base}/h/${h.id}`)}>
            <span><b>{h.name}</b><small>☆ {h.rating}・{h.hours.split('（')[0]}</small><small>{h.addr}</small></span><img src={f.kind === 'care' ? careHouse : medKit} alt="" />
          </button>
        ))}
      </div>
    </Shell>
  )
}
const CloseX = () => <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
export function MedMap() { return <MedMapV2 /> }

// ───── 醫院詳情 ─────
export function HospitalDetail() {
  const f = useFlow(), c = f.copy
  const nav = useNavigate()
  const { hid } = useParams()
  const { pet } = useForestPet()
  const { plans, ensure } = usePlans(pet?.id ?? 'x')
  const h = resolveOrg(f.orgs, hid)
  const [toast, setToast] = useState('')
  const has = plans.some((p) => p.hid === h.id)
  return (
    <Shell onBack={() => nav(-1)} right={undefined}>
      {f.kind !== 'med' && <button className={s.add} onClick={() => { ensure(h); setToast(has ? `已經在${c.title}裡了` : `已加入${c.title}`) }}><PlusCircleIcon width={16} height={16} />{c.addToPlan}</button>}
      <h1 className={s.dTitle}>{h.name}</h1>
      <div className={s.info}><dl><dt>地址</dt><dd>{h.addr}</dd><dt>營業時間</dt><dd>{h.hours}</dd><dt>電話</dt><dd>{h.phone}</dd></dl></div>
      <div className={s.info}><h4>{c.svc}</h4><ul>{h.services.map((x) => <li key={x}>{x}</li>)}</ul><small>資料來源：{f.kind === 'care' ? '機構認領' : '院所認領'}・12 位使用者標記</small></div>
      <div className={s.reward}><span><b>開始規劃，獲得道具卡</b><p>{c.reward}</p></span><span className={s.ic}>🎴</span></div>
      {f.kind === 'med' ? (
        <div className={s.bot}>
          {has ? <button className={s.w}><CheckIcon width={16} height={16} />已加入</button> : <button className={s.o} onClick={() => ensure(h)}><PlusCircleIcon width={16} height={16} />加入規劃</button>}
          <button className={has ? s.o : s.w} onClick={() => nav(`${f.base}/prep/${ensure(h)}`)}><DocI />準備拜訪</button>
        </div>
      ) : (
      <div className={s.bot}><button className={s.w} style={{ borderRadius: 21, height: 42, flex: 1, fontSize: 14, fontWeight: 700, background: '#fff', color: '#222' }} onClick={() => (f.kind === 'care' ? nav(`${f.base}/call/${ensure(h)}`) : (window.location.href = `tel:${h.phone.replace(/-/g, '')}`))}>電話諮詢</button><button className={s.o} onClick={() => nav(`${f.base}/prep/${ensure(h)}`)}>準備拜訪</button></div>
      )}
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
    </Shell>
  )
}

// ───── 拜訪前準備 ─────
export function MedPrep() {
  const f = useFlow(), c = f.copy
  const nav = useNavigate()
  const { pid } = useParams()
  const { pet } = useForestPet()
  const { plans, patch } = usePlans(pet?.id ?? 'x')
  const plan = plans.find((p) => p.id === pid)
  const [step, setStep] = useState<1 | 2>(plan && plan.questions.length ? 2 : 1)
  const [text, setText] = useState(plan?.prep ?? '')
  const [busy, setBusy] = useState(false)
  const [adding, setAdding] = useState(false)
  const [nq, setNq] = useState('')
  const [toast, setToast] = useState('')
  const { requestLeave, dialog } = useLeaveGuard(step === 1 && text.trim() !== (plan?.prep ?? '').trim(), () => nav(-1))
  if (!plan) return null
  const ask = () => { setBusy(true); setTimeout(() => { patch(plan.id, { prep: text, questions: f.makeQuestions(text, plan.name) }); setBusy(false); setStep(2) }, 1500) }
  const depart = () => { window.open(mapUrl(plan.name, plan.addr), '_blank', 'noopener'); nav(`${f.base}/go/${plan.id}`, { replace: true }) }
  if (step === 1) {
    return (
      <Shell warm onBack={requestLeave} noNav={false}>
        {dialog}
        <div className={s.stage}><div className={s.sp}>✦</div><h1 className={s.pt}>出發前，先整理疑問吧！</h1>
          <p className={s.pp}>{c.prepIntro}</p></div>
        <div className={s.stage2}>
          <div className={s.ta}><textarea value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} placeholder={c.prepPh} /><small>{text.length} / 1000 字</small></div>
          <div className={s.sug}>可以寫寫看：{Object.keys(c.hints).map((k) => <button key={k} onClick={() => setText((t) => (t ? t + '\n' : '') + c.hints[k])}>{k}</button>)}</div>
          <div className={s.dim} style={{ position: 'static', margin: '24px 16px 0' }}><button className={s.o} onClick={ask}>✦ 完成，請 AI 整理</button></div>
        </div>
        {busy && <Loading variant="overlay" label="AI 整理中•••" />}
      </Shell>
    )
  }
  return (
    <Shell title="拜訪前的準備" onBack={() => (plan.questions.length ? nav(-1) : setStep(1))} warm>
      <div className={s.nbox}><span className={s.ic}><DocI /></span><div><b>你的筆記</b><p>{plan.prep || '（沒有寫下筆記）'}</p></div><button onClick={() => setStep(1)}>編輯</button></div>
      <div className={s.aiH}>✦ AI 幫你整理的提問</div>
      {plan.questions.map((q, i) => <div key={q.id} className={s.q} style={{ animationDelay: `${i * 0.12}s` }}><em>{i + 1}</em><div><b>{q.cat}</b><p>{q.q}</p></div></div>)}
      <button className={s.dashQ} onClick={() => setAdding(true)}><SmallPlusCircleIcon />自行新增提問</button>
      <div style={{ height: 150 }} />
      <div className={s.dim}><button className={s.o} onClick={depart}>➤ 出發，開啟地圖！</button><button className={s.w} onClick={() => { setToast('已儲存，之後再出發'); setTimeout(() => nav(f.base), 900) }}>儲存資料，之後再出發</button></div>
      {adding && <Overlay onClose={() => setAdding(false)}><div className={s.win} >
        <b style={{ display: 'block', marginBottom: 10 }}>自行新增提問</b>
        <textarea className={s.fi} rows={3} value={nq} onChange={(e) => setNq(e.target.value)} placeholder="例如：可以在院內做安寧緩和評估嗎？" />
        <button className={s.btnO} style={{ marginTop: 12, height: 40 }} onClick={() => { if (nq.trim()) patch(plan.id, (p) => ({ questions: [...p.questions, { id: uid(), cat: '自訂', q: nq.trim(), checked: false, a: '' }] })); setNq(''); setAdding(false) }}>新增</button></div></Overlay>}
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
    </Shell>
  )
}

// ───── 出發（開啟 Google 地圖後回到 app 的抵達提示）─────
export function MedGo() {
  const f = useFlow(), c = f.copy
  const nav = useNavigate()
  const { pid } = useParams()
  const { pet } = useForestPet()
  const { plans } = usePlans(pet?.id ?? 'x')
  const plan = plans.find((p) => p.id === pid)
  if (!plan) return null
  return (
    <Shell title="導航" onBack={() => nav(f.base)} warm={false}>
      <div className={s.go2}><b>已在 Google 地圖開啟導航</b><p>前往 {plan.name}<br />{plan.addr}<br />抵達後回到這裡，按下方「我到了」。</p></div>
      <div className={s.dim}><button className={s.o} onClick={() => nav(`${f.base}/arrive/${plan.id}`, { replace: true })}>我到了</button><button className={s.w} onClick={() => window.open(mapUrl(plan.name, plan.addr), '_blank', 'noopener')}>再開一次地圖</button></div>
    </Shell>
  )
}

// ───── 抵達：記下提問回答 ─────
export function MedArrive() {
  const f = useFlow(), c = f.copy
  const nav = useNavigate()
  const { pid } = useParams()
  const { pet } = useForestPet()
  const { plans, patch } = usePlans(pet?.id ?? 'x')
  const plan = plans.find((p) => p.id === pid)
  if (!plan) return null
  const setQ = (id: string, f: Partial<Plan['questions'][0]>) => patch(plan.id, (p) => ({ questions: p.questions.map((q) => (q.id === id ? { ...q, ...f } : q)) }))
  return (
    <Shell title="" onBack={() => nav(f.base)} warm>
      <div className={s.arrCard}><span className={s.ic}>📍</span><div><small>你已經抵達！</small><b>{plan.name}</b></div></div>
      <div className={s.secH}><DocI />試著記下這次提問的回答吧</div>
      {plan.questions.length === 0 && <p style={{ margin: '0 22px 12px', fontSize: 12, color: '#666' }}>這次沒有準備提問，直接記錄拜訪結果吧。</p>}
      {plan.questions.map((q) => (
        <div key={q.id} className={s.qa}>
          <div className={s.t}><input type="checkbox" checked={q.checked} onChange={(e) => setQ(q.id, { checked: e.target.checked })} aria-label="已詢問" />{q.cat}</div>
          <p>{q.q}</p><textarea className={s.fi} rows={1} value={q.a} placeholder={f.kind === 'care' ? '你的觀察／人員回答' : '你的觀察／人員回答／醫生意見'} onChange={(e) => setQ(q.id, { a: e.target.value })} />
        </div>
      ))}
      <div style={{ height: 80 }} />
      <div className={s.dim}><button className={s.o} onClick={() => nav(`${f.base}/record/${plan.id}`, { replace: true })}>✓ 結束，記錄拜訪結果</button></div>
    </Shell>
  )
}

// ───── 電話諮詢（長照 08b）：撥打後記下對方的回答 ─────
export function MedCall() {
  const f = useFlow()
  const nav = useNavigate()
  const { pid } = useParams()
  const { pet } = useForestPet()
  const { plans, patch } = usePlans(pet?.id ?? 'x')
  const plan = plans.find((p) => p.id === pid)
  useEffect(() => {
    if (plan && plan.questions.length === 0) {
      const q = (cat: string, text: string) => ({ id: uid(), cat, q: text, checked: false, a: '' })
      patch(plan.id, { questions: [q('能不能照顧', `${pet?.name ?? '毛孩'}目前的狀況，你們可以照顧嗎？有沒有不能接受的情況？`), q('日常照顧', '怎麼協助起身、餵食和清潔？一天固定巡看幾次？'), q('費用與試托', '費用怎麼計算？可以先試托一天再決定嗎？')] })
    }
  }, [plan?.id]) // eslint-disable-line
  if (!plan) return null
  const setQ = (id: string, g: Partial<Plan['questions'][0]>) => patch(plan.id, (p) => ({ questions: p.questions.map((q) => (q.id === id ? { ...q, ...g } : q)) }))
  return (
    <Shell title="電話諮詢" onBack={() => nav(-1)} warm>
      <div className={s.arrCard}><span className={s.ic}>📞</span><div><small>{plan.phone}</small><b>{plan.name}</b></div><a href={`tel:${plan.phone.replace(/-/g, '')}`} style={{ marginLeft: 'auto', padding: '8px 16px', borderRadius: 18, background: 'var(--accent)', color: '#222', fontWeight: 700, fontSize: 13, textDecoration: 'none' }}>撥打</a></div>
      <div className={s.secH}><DocI />試著記下這次提問的回答吧</div>
      {plan.questions.map((q) => (
        <div key={q.id} className={s.qa}>
          <div className={s.t}><input type="checkbox" checked={q.checked} onChange={(e) => setQ(q.id, { checked: e.target.checked })} aria-label="已詢問" />{q.cat}</div>
          <p>{q.q}</p><textarea className={s.fi} rows={1} value={q.a} placeholder="對方的回答" onChange={(e) => setQ(q.id, { a: e.target.value })} />
        </div>
      ))}
      <div style={{ height: 80 }} />
      <div className={s.dim}><button className={s.o} onClick={() => nav(`${f.base}/record/${plan.id}`, { replace: true })}>✓ 結束，記錄諮詢結果</button></div>
    </Shell>
  )
}

// ───── 紀錄這次導航拜訪 ─────
export function MedRecord() {
  const f = useFlow(), c = f.copy
  const nav = useNavigate()
  const { pid } = useParams()
  const { pet } = useForestPet()
  const { plans, patch } = usePlans(pet?.id ?? 'x')
  const plan = plans.find((p) => p.id === pid)
  const [d, setD] = useState<Plan | null>(plan ?? null)
  const done = useRef(false)
  const set = (p: Partial<Plan>) => setD((o) => (o ? { ...o, ...p } : o))
  const dirty = !!plan && !!d && (['category', 'doctor', 'fee', 'treat', 'drugs', 'thoughts'] as const).some((k) => d[k] !== plan[k])
  const { requestLeave, dialog } = useLeaveGuard(dirty && !done.current, () => nav(-1))
  if (!plan || !d) return null
  const save = () => {
    done.current = true
    patch(plan.id, { category: d.category, doctor: d.doctor, fee: d.fee, treat: d.treat, drugs: d.drugs, thoughts: d.thoughts, note: d.thoughts.trim() || plan.note, visits: plan.visits + 1 })
    nav(`${f.base}/card/${plan.id}`, { replace: true })
  }
  return (
    <Shell title="紀錄" onBack={requestLeave} warm>
      {dialog}
      <button className={s.okBanner} onClick={() => nav(`${f.base}/view/${plan.id}`)}><span className={s.ck}><CheckIcon width={16} height={16} /></span><span><b>已收錄提問！</b><small>之後看紀錄時，可以重新閱覽這次的提問與回答。</small></span></button>
      <h2 className={s.sub}>{plan.name}在你心中的類別是⋯</h2>
      <div className={s.chips} data-noswipe style={{ flexWrap: 'wrap', overflow: 'visible' }}>{f.cats.map((x) => <button key={x} className={`${s.chip} ${d.category === x ? s.on : ''}`} onClick={() => set({ category: x })}>{x}</button>)}</div>
      <div className={s.rec}>
        <div className={s.two}><div><label>{c.staff}</label><input className={s.fi} value={d.doctor} onChange={(e) => set({ doctor: e.target.value })} /></div><div><label>{c.fee}</label><input className={s.fi} value={d.fee} placeholder={c.feePh} onChange={(e) => set({ fee: e.target.value })} /></div></div>
        <label>{c.treat}</label><input className={s.fi} value={d.treat} onChange={(e) => set({ treat: e.target.value })} />
        <label>{c.gear}</label><input className={s.fi} value={d.drugs} onChange={(e) => set({ drugs: e.target.value })} />
        <label>我的想法</label><textarea className={s.fi} rows={3} value={d.thoughts} onChange={(e) => set({ thoughts: e.target.value })} />
      </div>
      <div className={s.dim} style={{ position: 'static', margin: '0 16px' }}><button className={s.o} onClick={save}>✓ 儲存紀錄</button></div>
    </Shell>
  )
}

// ───── 看紀錄 ─────
export function MedView() {
  const f = useFlow(), c = f.copy
  const nav = useNavigate()
  const { pid } = useParams()
  const { pet } = useForestPet()
  const { plans } = usePlans(pet?.id ?? 'x')
  const plan = plans.find((p) => p.id === pid)
  if (!plan) return null
  const row = (k: string, v: string) => <><label>{k}</label><div className={s.fi} style={{ background: 'none', padding: '4px 0' }}>{v || '—'}</div></>
  return (
    <Shell title={`${plan.name}的紀錄`} onBack={() => nav(-1)} warm>
      <div className={s.rec}>{row('類別', plan.category)}{row(c.staff, plan.doctor)}{row(c.fee, plan.fee)}{row(c.treat, plan.treat)}{row(c.gear, plan.drugs)}{row('我的想法', plan.thoughts)}</div>
      <div className={s.secH}><DocI />提問與回答</div>
      {plan.questions.length === 0 && <p style={{ margin: '0 22px', fontSize: 12, color: '#666' }}>還沒有收錄的提問。</p>}
      {plan.questions.map((q) => <div key={q.id} className={s.qa}><div className={s.t}>{q.checked ? '☑' : '☐'} {q.cat}</div><p>{q.q}</p><div className={s.fi} style={{ minHeight: 0 }}>{q.a || '（尚未記錄回答）'}</div></div>)}
    </Shell>
  )
}

// ───── 道具卡 ─────
const DOTS = [
  { x: 36, y: 186, c: '#9fd3c2' }, { x: 348, y: 186, c: '#f4b880' }, { x: 20, y: 366, c: '#c9c4ee' }, { x: 364, y: 396, c: '#f4b880' },
  { x: 46, y: 571, c: '#9fd3c2' }, { x: 341, y: 576, c: '#fbe3a0' }, { x: 52, y: 56, c: '#f4b880' }, { x: 332, y: 56, c: '#9fd3c2' },
  { x: 300, y: 130, c: '#c9c4ee', r: 30 }, { x: 24, y: 130, c: '#f4b880', r: -40 }, { x: 28, y: 470, c: '#c9c4ee', r: 25 },
]
export function MedCard() {
  const f = useFlow(), c = f.copy
  const nav = useNavigate()
  const { pid } = useParams()
  const { pet } = useForestPet()
  const { plans } = usePlans(pet?.id ?? 'x')
  const plan = plans.find((p) => p.id === pid)
  const cat = f.kind
  const [got, setGot] = useState(() => peekProp(cat, pid ?? ''))
  const [flip, setFlip] = useState(() => !!got)
  const [burst, setBurst] = useState(false)
  const prop = got ?? CATALOG[cat][0]
  const conf = useRef(Array.from({ length: 22 }, (_, i) => ({ dx: (Math.random() - 0.5) * 340, dy: -60 - Math.random() * 260, c: ['#f4b880', '#9fd3c2', '#fbe3a0', '#c9c4ee'][i % 4], l: 30 + Math.random() * 40 }))).current
  const open = () => { if (flip) return; setBurst(true); setTimeout(() => { setGot(awardProp(cat, plan?.name || (cat === 'med' ? '醫療院所' : '長照機構'), pid ?? '') ?? CATALOG[cat][CATALOG[cat].length - 1]); setFlip(true) }, 350) }
  return (
    <div className={`${s.cardPg} ${f.kind === 'care' ? s.care : ''}`}>
      <div className={s.glow} />
      {DOTS.map((d, i) => <i key={i} className={`${s.dot} ${d.r ? s.r : ''}`} style={{ left: d.x, top: d.y, background: d.c, transform: d.r ? `rotate(${d.r}deg)` : undefined }} />)}
      {!flip ? <><h2>翻開這次拜訪<br />獲得的道具卡！</h2><p className={s.sub2}>點一下卡片就能翻開</p></> : <><h2>獲得新的道具卡！</h2><span className={s.ok2}><CheckIcon width={14} height={14} />已放入道具箱</span></>}
      <div className={s.stageC}>
        {burst && conf.map((c, i) => <i key={i} className={`${s.cf} ${s.go}`} style={{ left: `${c.l}%`, top: '60%', background: c.c, ['--dx' as string]: `${c.dx}px`, ['--dy' as string]: `${c.dy}px` }} />)}
        <div className={`${s.tiltW} ${flip ? s.t2 : ''}`}>
          <div className={`${s.behind} ${flip ? s.gone : ''}`} />
          <div className={`${s.flip} ${flip ? s.f : ''}`} onClick={open} role="button" aria-label="翻開道具卡">
            <div className={`${s.face} ${s.back1}`}>
              <span className={s.badge}>{c.badge}</span>
              <span className={s.ring}><i className={f.kind === 'care' ? '' : s.k}><img src={f.kind === 'care' ? careBack : medBack} alt="" /></i></span>
              <b>NO. ？？</b><small>這次拜訪換到了什麼呢？</small>
              {[[24, 60], [226, 76], [34, 250], [216, 238], [120, 300]].map(([x, y], i) => <span key={i} className={s.sp} style={{ left: x, top: y }} />)}
            </div>
            <div className={`${s.face} ${s.front}`}>
              <div className={s.pic}><em>NO.{prop.no}</em><img src={prop.img} alt="" style={{ width: 84, height: 76, objectFit: 'contain' }} /></div>
              <h3>{prop.name}<span>{prop.tag}</span></h3>
              <h5>它是什麼？</h5><p>{prop.what}</p><h5>什麼時候用？</h5><p>{prop.when}</p><h5>大概多少錢？</h5><p>{prop.price}</p>
            </div>
          </div>
        </div>
      </div>
      <div className={s.cardBtns}>
        {!flip ? <button className={s.o} onClick={open}>翻開道具卡</button> : <><button className={s.o} onClick={() => nav('/props')}>去道具箱看看</button><button className={s.w} onClick={() => nav(f.base, { replace: true })}>{c.home}</button></>}
      </div>
      <BottomNav />
    </div>
  )
}
export type { Hospital }
