import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { uid } from '../../data/storage'
import { host } from '../../components/portal'
import TopBar from '../../components/TopBar'
import BottomNav from '../../components/BottomNav'
import Toast from '../../components/Toast'
import Loading from '../../components/Loading'
import { BackIcon, PlusCircleIcon, SearchIcon, SmallPlusCircleIcon, CheckIcon } from '../../components/Icons'
import SortableList from '../../components/SortableList'
import useLeaveGuard from '../../components/useLeaveGuard'
import PetSwitch from './PetSwitch'
import { AREAS, CATS, HOSPITALS, PROPS, TAGS, makeQuestions, useForestPet, usePlans, type Hospital, type Plan } from './data'
import s from './forest.module.css'

const Ico = ({ d, size = 16 }: { d: string; size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
const PhoneI = () => <Ico d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />
const NavI = () => <Ico d="M3 11 21 3l-8 18-2-8z" />
const DocI = () => <Ico d="M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6" />
const mapUrl = (name: string, addr: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${name} ${addr}`)}`
const Overlay = ({ children, onClose }: { children: ReactNode; onClose: () => void }) => createPortal(<div className={s.back} onClick={onClose}><div onClick={(e) => e.stopPropagation()} style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>{children}</div></div>, host())
const Shell = ({ title, children, warm = true, onBack, right, noNav }: { title?: string; children: ReactNode; warm?: boolean; onBack?: () => void; right?: ReactNode; noNav?: boolean }) => (
  <div className={`${s.page} ${warm ? s.warm : ''}`}><TopBar title={title ?? ''} bg="transparent" onBack={onBack} right={right} />{children}{!noNav && <BottomNav />}</div>
)

/** 輸入文字後先跳出的示意機構卡片（模擬搜尋結果） */
function Suggest({ q, onPick, style }: { q: string; onPick: (h: Hospital) => void; style?: React.CSSProperties }) {
  const key = q.trim()
  if (!key) return null
  const hit = HOSPITALS.filter((h) => h.name.includes(key) || h.addr.includes(key) || h.tags.some((t) => t.includes(key)))
  const list = hit.length ? hit : HOSPITALS.slice(0, 3)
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

// ───── 醫療規劃主頁 ─────
export function MedHome() {
  const { pet } = useForestPet()
  return <MedHomeInner key={pet?.id} />
}
function MedHomeInner() {
  const nav = useNavigate()
  const { pet } = useForestPet()
  const { plans, setPlans } = usePlans(pet?.id ?? 'x')
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const list = plans.filter((p) => !cat || p.category === cat)
  const cats = ['一般看診', '夜間急診', '住院加護', '到府安寧']
  return (
    <Shell title="醫療規劃" onBack={() => nav('/forest/menu')} right={<PetSwitch />}>
      <div className={s.mHead}><i style={pet?.photo ? { backgroundImage: `url(${pet.photo})` } : undefined} /><div><h1>{pet?.name}的醫療規劃</h1><small>已收藏 {plans.length} 間醫療院所</small></div></div>
      <label className={s.search}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="查找醫療機構" onKeyDown={(e) => e.key === 'Enter' && nav(q.trim() ? `/forest/med/map?area=${encodeURIComponent('目前位置附近')}&kw=${encodeURIComponent(q.trim())}` : '/forest/med/find')} /><SearchIcon width={18} height={18} /></label>
      {q.trim() ? <Suggest q={q} onPick={(h) => nav(`/forest/med/h/${h.id}`)} /> : <>
      <div className={s.chips} data-noswipe>{cats.map((c) => <button key={c} className={`${s.chip} ${cat === c ? s.on : ''}`} onClick={() => setCat(cat === c ? '' : c)}>{c}</button>)}</div>
      <div style={{ padding: '0 16px', marginBottom: 14 }}><SortableList items={list} gap={14} disabled={!!cat} onChange={(next) => setPlans((all) => (cat ? all : next))} render={(p) => (
        <section className={s.planCard} style={{ margin: 0 }}>
          <h3>{p.name}</h3><small>{p.dist}・{p.hours}{p.doctor && `・${p.doctor}`}</small>
          {p.note && <div className={s.note}>備註：{p.note}</div>}
          <div className={s.acts}>
            <a href={`tel:${p.phone.replace(/-/g, '')}`}><PhoneI />撥打</a>
            <button onClick={() => { window.open(mapUrl(p.name, p.addr), '_blank', 'noopener'); nav(`/forest/med/go/${p.id}`) }}><NavI />導航</button>
            {p.visits > 0 && <button onClick={() => nav(`/forest/med/view/${p.id}`)}><DocI />看紀錄</button>}
          </div>
        </section>
      )} /></div>
      {list.length === 0 && <p style={{ textAlign: 'center', fontSize: 12, color: '#777' }}>沒有符合的醫療規劃</p>}
      <button className={s.addPlan} onClick={() => nav('/forest/med/find')}><SmallPlusCircleIcon />新增醫療規劃</button>
      </>}
    </Shell>
  )
}

// ───── 查找 ─────
export function MedFind() {
  const nav = useNavigate()
  const [area, setArea] = useState(AREAS[0])
  const [tags, setTags] = useState<string[]>(['24H 急診', '安寧緩和', '夜間門診'])
  const [pickArea, setPickArea] = useState(false)
  const [kw, setKw] = useState('')
  const search = (near = false) => nav(`/forest/med/map?area=${encodeURIComponent(near ? '目前位置附近' : area)}&tags=${encodeURIComponent(near ? '' : tags.join(','))}&kw=${encodeURIComponent(kw)}`)
  return (
    <Shell warm={false} noNav={false}>
      <label className={s.search} style={{ position: 'absolute', left: 0, right: 0, top: 11, margin: '0 16px 0 56px', zIndex: 8 }}><input value={kw} onChange={(e) => setKw(e.target.value)} placeholder="查找醫療機構" onKeyDown={(e) => e.key === 'Enter' && search()} /><SearchIcon width={18} height={18} /></label>
      <div style={{ height: 6 }} />
      {kw.trim() && <Suggest q={kw} onPick={(h) => nav(`/forest/med/h/${h.id}`)} style={{ position: 'absolute', left: 0, right: 0, top: 56, bottom: 0, zIndex: 7, margin: 0, padding: '14px 16px 110px', overflowY: 'auto', background: 'var(--bg)' }} />}
      <div className={s.box}>
        <button className={s.area} onClick={() => setPickArea(true)}><b>地區</b><span>{area} ›</span></button>
        <h4>條件</h4>
        <div className={s.tags}>{TAGS.map((t) => <button key={t} className={`${s.tag} ${tags.includes(t) ? s.on : ''}`} onClick={() => setTags((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]))}>{t}</button>)}</div>
      </div>
      <div className={s.row2}><button className={s.clr} onClick={() => setTags([])}>清除條件</button><button className={s.ok} onClick={() => search()}>搜尋</button></div>
      <button className={s.near} onClick={() => search(true)}><i>◎</i><span><b>找附近的醫院</b><small>用目前位置，搜尋 3 公里內的院所</small></span><span>›</span></button>
      {pickArea && <Overlay onClose={() => setPickArea(false)}><div className={s.win} style={{ background: '#fff', padding: 14, maxHeight: 420, overflow: 'auto' }}>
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
export function MedMap() {
  const nav = useNavigate()
  const q = new URLSearchParams(useLocation().search)
  const area = q.get('area') || '新北市永和區'
  const tags = (q.get('tags') || '').split(',').filter(Boolean)
  const kw = q.get('kw') || ''
  const list = HOSPITALS.filter((h) => tags.every((t) => h.tags.includes(t)) && (!kw || h.name.includes(kw)))
  const shown = list.length ? list : HOSPITALS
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
            <button key={h.id} className={s.hc} onClick={() => nav(`/forest/med/h/${h.id}`)}>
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

// ───── 醫院詳情 ─────
export function HospitalDetail() {
  const nav = useNavigate()
  const { hid } = useParams()
  const { pet } = useForestPet()
  const { plans, ensure } = usePlans(pet?.id ?? 'x')
  const h = HOSPITALS.find((x) => x.id === hid) ?? HOSPITALS[0]
  const [toast, setToast] = useState('')
  const has = plans.some((p) => p.hid === h.id)
  return (
    <Shell onBack={() => nav(-1)} right={undefined}>
      <button className={s.add} onClick={() => { ensure(h); setToast(has ? '已經在醫療規劃裡了' : '已加入醫療規劃') }}><PlusCircleIcon width={16} height={16} />加入醫療規劃</button>
      <h1 className={s.dTitle}>{h.name}</h1>
      <div className={s.info}><dl><dt>地址</dt><dd>{h.addr}</dd><dt>營業時間</dt><dd>{h.hours}</dd><dt>電話</dt><dd>{h.phone}</dd></dl></div>
      <div className={s.info}><h4>專長與服務</h4><ul>{h.services.map((x) => <li key={x}>{x}</li>)}</ul><small>資料來源：院所認領・12 位使用者標記</small></div>
      <div className={s.reward}><span><b>開始規劃，獲得道具卡</b><p>拜訪後會得到一張道具卡，認識之後可能用到的照護用具。</p></span><span className={s.ic}>🎴</span></div>
      <div className={s.bot}><a className={s.w} style={{ display: 'grid', placeItems: 'center', borderRadius: 21, height: 42, flex: 1, fontSize: 14, fontWeight: 700, background: '#fff', color: '#222', textDecoration: 'none' }} href={`tel:${h.phone.replace(/-/g, '')}`}>電話諮詢</a><button className={s.o} onClick={() => nav(`/forest/med/prep/${ensure(h)}`)}>準備拜訪</button></div>
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
    </Shell>
  )
}

// ───── 拜訪前準備 ─────
const HINTS: Record<string, string> = { 等候環境: '等候環境：', 人員態度: '人員態度：', 毛孩近況: '毛孩近況：', 費用: '費用：' }
export function MedPrep() {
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
  const ask = () => { setBusy(true); setTimeout(() => { patch(plan.id, { prep: text, questions: makeQuestions(text, plan.name) }); setBusy(false); setStep(2) }, 1500) }
  const depart = () => { window.open(mapUrl(plan.name, plan.addr), '_blank', 'noopener'); nav(`/forest/med/go/${plan.id}`, { replace: true }) }
  if (step === 1) {
    return (
      <Shell warm onBack={requestLeave} noNav={false}>
        {dialog}
        <div className={s.stage}><div className={s.sp}>✦</div><h1 className={s.pt}>出發前，先整理疑問吧！</h1>
          <p className={s.pp}>可以從醫院的環境、人員態度列出觀察清單，也可以寫下你想了解的事情，AI 會幫你整理成拜訪時的提問。</p></div>
        <div className={s.stage2}>
          <div className={s.ta}><textarea value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} placeholder={'挑選醫療院所時，你最看重什麼？\n最近毛孩的狀態怎麼樣呢？\n你目前做了哪些不確定的醫療處置呢？\n（寫得越詳細越好）'} /><small>{text.length} / 1000 字</small></div>
          <div className={s.sug}>可以寫寫看：{Object.keys(HINTS).map((k) => <button key={k} onClick={() => setText((t) => (t ? t + '\n' : '') + HINTS[k])}>{k}</button>)}</div>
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
      <div className={s.dim}><button className={s.o} onClick={depart}>➤ 出發，開啟地圖！</button><button className={s.w} onClick={() => { setToast('已儲存，之後再出發'); setTimeout(() => nav('/forest/med'), 900) }}>儲存資料，之後再出發</button></div>
      {adding && <Overlay onClose={() => setAdding(false)}><div className={s.win} style={{ background: '#fff' }}>
        <b style={{ display: 'block', marginBottom: 10 }}>自行新增提問</b>
        <textarea className={s.fi} rows={3} value={nq} onChange={(e) => setNq(e.target.value)} placeholder="例如：可以在院內做安寧緩和評估嗎？" />
        <button className={s.btnO} style={{ marginTop: 12, height: 40 }} onClick={() => { if (nq.trim()) patch(plan.id, (p) => ({ questions: [...p.questions, { id: uid(), cat: '自訂', q: nq.trim(), checked: false, a: '' }] })); setNq(''); setAdding(false) }}>新增</button></div></Overlay>}
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
    </Shell>
  )
}

// ───── 出發（開啟 Google 地圖後回到 app 的抵達提示）─────
export function MedGo() {
  const nav = useNavigate()
  const { pid } = useParams()
  const { pet } = useForestPet()
  const { plans } = usePlans(pet?.id ?? 'x')
  const plan = plans.find((p) => p.id === pid)
  if (!plan) return null
  return (
    <Shell title="導航" onBack={() => nav('/forest/med')} warm={false}>
      <div className={s.go2}><b>已在 Google 地圖開啟導航</b><p>前往 {plan.name}<br />{plan.addr}<br />抵達後回到這裡，按下方「我到了」。</p></div>
      <div className={s.dim}><button className={s.o} onClick={() => nav(`/forest/med/arrive/${plan.id}`, { replace: true })}>我到了</button><button className={s.w} onClick={() => window.open(mapUrl(plan.name, plan.addr), '_blank', 'noopener')}>再開一次地圖</button></div>
    </Shell>
  )
}

// ───── 抵達：記下提問回答 ─────
export function MedArrive() {
  const nav = useNavigate()
  const { pid } = useParams()
  const { pet } = useForestPet()
  const { plans, patch } = usePlans(pet?.id ?? 'x')
  const plan = plans.find((p) => p.id === pid)
  if (!plan) return null
  const setQ = (id: string, f: Partial<Plan['questions'][0]>) => patch(plan.id, (p) => ({ questions: p.questions.map((q) => (q.id === id ? { ...q, ...f } : q)) }))
  return (
    <Shell title="" onBack={() => nav('/forest/med')} warm>
      <div className={s.arrCard}><span className={s.ic}>📍</span><div><small>你已經抵達！</small><b>{plan.name}</b></div></div>
      <div className={s.secH}><DocI />試著記下這次提問的回答吧</div>
      {plan.questions.length === 0 && <p style={{ margin: '0 22px 12px', fontSize: 12, color: '#666' }}>這次沒有準備提問，直接記錄拜訪結果吧。</p>}
      {plan.questions.map((q) => (
        <div key={q.id} className={s.qa}>
          <div className={s.t}><input type="checkbox" checked={q.checked} onChange={(e) => setQ(q.id, { checked: e.target.checked })} aria-label="已詢問" />{q.cat}</div>
          <p>{q.q}</p><textarea className={s.fi} rows={1} value={q.a} placeholder="你的觀察／人員回答／醫生意見" onChange={(e) => setQ(q.id, { a: e.target.value })} />
        </div>
      ))}
      <div style={{ height: 80 }} />
      <div className={s.dim}><button className={s.o} onClick={() => nav(`/forest/med/record/${plan.id}`, { replace: true })}>✓ 結束，記錄拜訪結果</button></div>
    </Shell>
  )
}

// ───── 紀錄這次導航拜訪 ─────
export function MedRecord() {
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
    nav(`/forest/med/card/${plan.id}`, { replace: true })
  }
  return (
    <Shell title="紀錄" onBack={requestLeave} warm>
      {dialog}
      <button className={s.okBanner} onClick={() => nav(`/forest/med/view/${plan.id}`)}><span className={s.ck}><CheckIcon width={16} height={16} /></span><span><b>已收錄提問！</b><small>之後看紀錄時，可以重新閱覽這次的提問與回答。</small></span></button>
      <h2 className={s.sub}>{plan.name}在你心中的類別是⋯</h2>
      <div className={s.chips} data-noswipe style={{ flexWrap: 'wrap', overflow: 'visible' }}>{CATS.map((c) => <button key={c} className={`${s.chip} ${d.category === c ? s.on : ''}`} onClick={() => set({ category: c })}>{c}</button>)}</div>
      <div className={s.rec}>
        <div className={s.two}><div><label>醫師</label><input className={s.fi} value={d.doctor} onChange={(e) => set({ doctor: e.target.value })} /></div><div><label>費用範圍</label><input className={s.fi} value={d.fee} placeholder="例：回診 500 元" onChange={(e) => set({ fee: e.target.value })} /></div></div>
        <label>可以來處理的狀況</label><input className={s.fi} value={d.treat} onChange={(e) => set({ treat: e.target.value })} />
        <label>院內有的藥品／器材</label><input className={s.fi} value={d.drugs} onChange={(e) => set({ drugs: e.target.value })} />
        <label>我的想法</label><textarea className={s.fi} rows={3} value={d.thoughts} onChange={(e) => set({ thoughts: e.target.value })} />
      </div>
      <div className={s.dim} style={{ position: 'static', margin: '0 16px' }}><button className={s.o} onClick={save}>✓ 儲存紀錄</button></div>
    </Shell>
  )
}

// ───── 看紀錄 ─────
export function MedView() {
  const nav = useNavigate()
  const { pid } = useParams()
  const { pet } = useForestPet()
  const { plans } = usePlans(pet?.id ?? 'x')
  const plan = plans.find((p) => p.id === pid)
  if (!plan) return null
  const row = (k: string, v: string) => <><label>{k}</label><div className={s.fi} style={{ background: 'none', padding: '4px 0' }}>{v || '—'}</div></>
  return (
    <Shell title={`${plan.name}的紀錄`} onBack={() => nav(-1)} warm>
      <div className={s.rec}>{row('類別', plan.category)}{row('醫師', plan.doctor)}{row('費用範圍', plan.fee)}{row('可以來處理的狀況', plan.treat)}{row('院內有的藥品／器材', plan.drugs)}{row('我的想法', plan.thoughts)}</div>
      <div className={s.secH}><DocI />提問與回答</div>
      {plan.questions.length === 0 && <p style={{ margin: '0 22px', fontSize: 12, color: '#666' }}>還沒有收錄的提問。</p>}
      {plan.questions.map((q) => <div key={q.id} className={s.qa}><div className={s.t}>{q.checked ? '☑' : '☐'} {q.cat}</div><p>{q.q}</p><div className={s.fi} style={{ minHeight: 0 }}>{q.a || '（尚未記錄回答）'}</div></div>)}
    </Shell>
  )
}

// ───── 道具卡 ─────
export function MedCard() {
  const nav = useNavigate()
  const { pid } = useParams()
  const { pet } = useForestPet()
  const { plans } = usePlans(pet?.id ?? 'x')
  const plan = plans.find((p) => p.id === pid)
  const [flip, setFlip] = useState(false)
  const [burst, setBurst] = useState(false)
  const [toast, setToast] = useState('')
  const prop = PROPS[(Math.max(1, (plan?.visits ?? 1)) - 1) % PROPS.length]
  const conf = useRef(Array.from({ length: 22 }, (_, i) => ({ dx: (Math.random() - 0.5) * 340, dy: -60 - Math.random() * 260, c: ['#f4b880', '#9fd3c2', '#fbe3a0', '#c9c4ee'][i % 4], l: 30 + Math.random() * 40 }))).current
  const open = () => { if (flip) return; setBurst(true); setTimeout(() => setFlip(true), 350) }
  return (
    <div className={s.cardPg}>
      {!flip ? <><h2>翻開這次拜訪<br />獲得的道具卡！</h2><p className={s.sub2}>點一下卡片就能翻開</p></> : <><h2>獲得新的道具卡！</h2><span className={s.ok2}>✓ 已放入道具箱</span></>}
      <div className={s.stageC}>
        {burst && conf.map((c, i) => <i key={i} className={`${s.cf} ${s.go}`} style={{ left: `${c.l}%`, top: '60%', background: c.c, ['--dx' as string]: `${c.dx}px`, ['--dy' as string]: `${c.dy}px` }} />)}
        <div className={`${s.flip} ${flip ? s.f : ''}`} onClick={open} role="button" aria-label="翻開道具卡">
          <div className={`${s.face} ${s.back1}`}><span className={s.badge}>醫療道具卡</span><span className={s.ring}>🧳</span><small>NO. ? ?<br />這次拜訪換到了什麼呢？</small></div>
          <div className={`${s.face} ${s.front}`}>
            <div className={s.pic}><em>NO.{prop.no}</em>{prop.icon}</div>
            <h3>{prop.name}<span>{prop.tag}</span></h3>
            <h5>• 它是什麼？</h5><p>{prop.what}</p><h5>• 什麼時候用？</h5><p>{prop.when}</p><h5>• 大概多少錢？</h5><p>{prop.price}</p>
          </div>
        </div>
      </div>
      <div className={s.cardBtns}>
        {!flip ? <button className={s.o} onClick={open}>翻開道具卡</button> : <><button className={s.o} onClick={() => setToast('道具箱尚未開放')}>去道具箱看看</button><button className={s.w} onClick={() => nav('/forest/med', { replace: true })}>回醫療首頁</button></>}
      </div>
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
      <BottomNav />
    </div>
  )
}
export type { Hospital }
