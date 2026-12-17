import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import TopBar from '../../components/TopBar'
import BottomNav from '../../components/BottomNav'
import Toast from '../../components/Toast'
import { PencilIcon, TrashIcon, SaveCheckIcon } from '../../components/Icons'
import Loading from '../../components/Loading'
import { host } from '../../components/portal'
import useLeaveGuard from '../../components/useLeaveGuard'
import ArriveBanner from '../../components/ArriveBanner'
import DangerConfirm from '../../components/DangerConfirm'
import { useSeen } from '../../state/progress'
import { useForestPet } from '../forest/data'
import { awardProp, CATALOG, loadGot, peekProp } from '../props/catalog'
import { uid } from '../../data/storage'
import harbor from '../../assets/v2/rite/harbor.svg'
import harborSm from '../../assets/v2/rite/harbor-small.svg'
import { AREAS, BASE, FEELINGS, RITE_ORGS, RITE_TAGS, RQS, makeRiteQuestions, summary, tagsFromAnswers, useRite, type RiteOrg, type RitePlan } from './data'
import m from '../../components/Modal.module.css'
import s from './rite.module.css'

const Ico = ({ d, size = 20 }: { d: string; size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
const I = {
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  right: 'm9 5 7 7-7 7', check: 'm5 12.5 4.5 4.5L19 7.5', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4-4', plus: 'M12 8v8M8 12h8M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8v.01', truck: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  brush: 'M9 3h6v5H9zM7 8h10l-1 5H8zM9 13v8M12 13v8M15 13v8', people: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c.4-3.2 2.8-5 6-5s5.6 1.8 6 5M17 10a2.4 2.4 0 1 0 0-4.8M16.5 14.2c2.6-.2 4.2 1.2 4.5 3.8',
  flame: 'M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.2 1 2 2 2 0-3-.5-5 1-8z', leaf: 'M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19c2-5 5-8 9-10', heart: 'M12 20s-7-4.3-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.700-7 10-7 10z',
  nav: 'M3 11 21 3l-8 18-2-8z', doc: 'M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6', pin: 'M12 21s-6-5.4-6-10a6 6 0 0 1 12 0c0 4.600-6 10-6 10zM12 8.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', save: 'M7 4h10v16l-5-3-5 3z',
  spark: 'M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM18 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z', turn: 'M8 20v-8a3 3 0 0 1 3-3h7M14 5l4 4-4 4',
}
const ico = (k: keyof typeof I, size?: number) => <Ico d={I[k]} size={size} />

const Pop = ({ children, onClose }: { children: ReactNode; onClose?: () => void }) => createPortal(<div className={m.backdrop} onClick={onClose}><div className={s.pop} onClick={(e) => e.stopPropagation()}>{children}</div></div>, host())

function Shell({ title, children, onBack, harbor: h = false, noNav, bare, right }: { title?: string; children: ReactNode; onBack?: () => void; right?: ReactNode; harbor?: boolean; noNav?: boolean; bare?: boolean }) {
  return (
    <div className={`${s.page} ${bare ? s.bare : ''}`}>
      {h && <img className={s.harbor} src={harbor} alt="" aria-hidden />}
      <TopBar title={title ?? ''} bg="transparent" onBack={onBack} right={right} />
      {children}
      {!noNav && <BottomNav />}
    </div>
  )
}
const useRiteCtx = () => {
  const { pet } = useForestPet()
  const r = useRite(pet?.id ?? 'x')
  return { pet, name: pet?.name ?? '毛孩', ...r }
}
const telHref = (p: string) => `tel:${p.replace(/-/g, '')}`
const mapUrl = (name: string, addr: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${name} ${addr}`)}`
const fill = (t: string, pet: string) => t.replace(/\{pet\}/g, pet)

// ───── 01 禮儀規劃主頁 ─────
export function RiteHome() {
  const { pet } = useForestPet()
  return <RiteHomeInner key={pet?.id} />
}
function RiteHomeInner() {
  const nav = useNavigate()
  const { pet, name, st, ensure, remove } = useRiteCtx()
  const [introSeen, markIntro] = useSeen('rite:intro')
  const [learnSeen] = useSeen('rite:learn')
  const [toast, setToast] = useState('')
  const answered = RQS.filter((q) => (st.ans[q.id] ?? []).length).length
  const want = tagsFromAnswers(st.ans)
  const cont = () => nav(learnSeen || answered ? `${BASE}/think` : `${BASE}/learn`)
  const card = (o: RiteOrg, hit: string[]) => {
    const saved = st.plans.find((p) => p.oid === o.id)
    return (
      <section className={s.org} key={o.id}>
        <button className={s.orgMain} onClick={() => nav(`${BASE}/h/${o.id}`)}><h3>{o.name}</h3><small>{o.dist}・{o.note}</small></button>
        <div className={s.orgRow}>
          <span className={s.fitBox}>{hit.length ? `符合你想的：${hit.join('、')}` : '離你不遠，可以先看看'}</span>
          <button className={`${s.mark} ${saved ? s.on : ''}`} aria-label={saved ? '取消收藏' : '收藏'} aria-pressed={!!saved} onClick={() => { if (saved) { remove(o.id); setToast('已取消收藏') } else { ensure(o); setToast('已收藏到禮儀規劃') } }}>{ico('save', 18)}</button>
        </div>
        {saved && saved.visits > 0 && <button className={s.viewRec} onClick={() => nav(`${BASE}/view/${saved.id}`)}>{ico('doc', 15)}看紀錄</button>}
      </section>
    )
  }
  const savedOrgs = st.plans.map((p) => ({ o: RITE_ORGS.find((x) => x.id === p.oid)!, hit: want.filter((t) => RITE_ORGS.find((x) => x.id === p.oid)?.tags.includes(t)) })).filter((x) => x.o)
  return (
    <Shell title="禮儀規劃" onBack={() => nav('/forest/menu')} harbor>
      <div className={s.mHead}><i style={pet?.photo ? { backgroundImage: `url(${pet.photo})` } : undefined}>{!pet?.photo && name.slice(0, 2)}</i><div><h1>{name}的禮儀規劃</h1><small>慢慢來，想到什麼再補上就好</small></div></div>
      <button className={s.help} onClick={() => nav(`${BASE}/help`)}>{ico('phone')}<span>現在就需要協助</span>{ico('right', 18)}</button>
      <section className={s.think}>
        <div className={s.thinkH}><h3>為{name}想的事</h3><button onClick={cont}>繼續想想</button></div>
        <div className={s.tiles}>
          {RQS.map((q) => { const v = summary(st.ans, q); return <button key={q.id} className={`${s.tile} ${v ? s.has : ''}`} onClick={() => nav(`${BASE}/think?q=${q.id}`)}><small>{q.label}</small><b>{v || '還沒想好'}</b></button> })}
        </div>
      </section>
      <h2 className={s.h2}>收藏的禮儀公司</h2>
      {savedOrgs.map((x) => card(x.o, x.hit))}
      <button className={s.dashBtn} onClick={() => nav(`${BASE}/find`)}>{ico('plus', 18)}尋找其他禮儀公司</button>
      <div style={{ height: 220 }} />
      {!introSeen && <Pop onClose={markIntro}><p className={s.introTx}>這裡會談到和{name}道別的準備。你可以只看一點點，隨時離開，選過的也都能改。</p><button className={s.popClose} onClick={markIntro}>知道了</button></Pop>}
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
    </Shell>
  )
}

// ───── 02 認識禮儀服務 ─────
export function RiteLearn() {
  const nav = useNavigate()
  const { name } = useRiteCtx()
  const [, markLearn] = useSeen('rite:learn')
  const [info, setInfo] = useState(false)
  const items: [string, string, string, boolean?][] = [
    ['truck', '接牠過去', '到家裡或醫院接牠，先安放在低溫的地方'], ['brush', '整理儀容', '梳理毛髮，換上熟悉的小毯子'], ['people', '好好說再見', '安排空間和時間，讓家人陪牠一會'],
    ['flame', '火化方式', '單獨進行，或和其他毛孩一起', true], ['leaf', '之後在哪裡', '帶回家、安放在塔位，或樹葬'], ['heart', '留下什麼', '毛髮、掌印、照片，做成紀念物'],
  ]
  return (
    <Shell title="禮儀公司可以幫什麼" onBack={() => nav(-1)} noNav={false}>
      <p className={s.lead}>不是每一項都需要。看看哪些對你和{name}有意義就好。</p>
      <div className={s.list}>{items.map(([ic, t, d, i]) => (
        <div key={t} className={s.li}><span className={s.liIc}>{ico(ic as keyof typeof I)}</span><span className={s.liTx}><b>{t}</b><small>{d}</small></span>{i && <button className={s.infoB} aria-label="這是什麼" onClick={() => setInfo(true)}>{ico('info')}</button>}</div>
      ))}</div>
      <div className={s.dock}>
        <button className={s.o} onClick={() => { markLearn(); nav(`${BASE}/think`, { replace: true }) }}>想想哪些適合{name}</button>
        <button className={s.w} onClick={() => { markLearn(); nav(BASE, { replace: true }) }}>今天先看到這裡就好</button>
      </div>
      {info && <Pop onClose={() => setInfo(false)}><DiffText onClose={() => setInfo(false)} /></Pop>}
    </Shell>
  )
}
const DiffText = ({ onClose }: { onClose: () => void }) => (
  <div className={s.diff}>
    <h3>火化方式有什麼差別？</h3>
    <p><b>單獨火化：</b>只有一隻毛孩，可以全程陪同，骨灰可以帶回家。費用通常較高。</p>
    <p><b>集體火化：</b>和其他毛孩一起，費用較低，通常不領回骨灰，會統一安放或灑葬。</p>
    <p><b>公立單位：</b>由各縣市動保處辦理，流程與收費依當地規定，建議先電話詢問。</p>
    <p className={s.dim}>沒有哪一種比較好，選你和牠都覺得安心的就好。</p>
    <button className={s.popClose} onClick={onClose}>知道了</button>
  </div>
)

// ───── 03 想想怎麼道別 ─────
export function RiteThink() {
  const nav = useNavigate()
  const loc = useLocation()
  const { name, st, setAns } = useRiteCtx()
  const first = new URLSearchParams(loc.search).get('q')
  const startIdx = first ? Math.max(0, RQS.findIndex((q) => q.id === first)) : Math.max(0, RQS.findIndex((q) => !(st.ans[q.id] ?? []).length))
  const [idx, setIdx] = useState(startIdx)
  const q = RQS[idx]
  const [sel, setSel] = useState<string[]>(() => st.ans[q.id] ?? [])
  const [rest, setRest] = useState(false)
  const [diff, setDiff] = useState(false)
  useEffect(() => { setSel(st.ans[q.id] ?? []) }, [idx]) // eslint-disable-line
  const pick = (o: string) => setSel((l) => (o === '還沒想好' ? ['還沒想好'] : q.multi ? (l.includes(o) ? l.filter((x) => x !== o) : [...l.filter((x) => x !== '還沒想好'), o]) : [o]))
  const next = () => {
    setAns(q.id, sel)
    if (idx === 0) return setRest(true)
    if (idx < RQS.length - 1) setIdx(idx + 1); else nav(BASE, { replace: true })
  }
  return (
    <Shell title={`為${name}想的事`} onBack={() => (idx > 0 ? setIdx(idx - 1) : nav(-1))}>
      <div className={s.prog}>{RQS.map((x, i) => <i key={x.id} className={i <= idx ? s.on : ''} />)}</div>
      <h2 className={s.qTitle}>{fill(q.title, name)}</h2>
      <p className={s.qSub}>先選現在的想法，之後隨時能改</p>
      <div className={s.opts} role={q.multi ? 'group' : 'radiogroup'}>
        {q.opts.map(([o, d]) => { const on = sel.includes(o); return (
          <button key={o} className={`${s.opt} ${on ? s.on : ''}`} role={q.multi ? 'checkbox' : 'radio'} aria-checked={on} onClick={() => pick(o)}>
            <i className={`${s.dot} ${q.multi ? s.sq : ''}`}>{on && (q.multi ? ico('check', 12) : null)}</i><span><b>{o}</b><small>{fill(d, name)}</small></span>
          </button>) })}
      </div>
      {(q.id === 'how') && <button className={s.diffLink} onClick={() => setDiff(true)}>{ico('info', 18)}這些有什麼差別？</button>}
      <div className={s.dock}>
        <button className={s.o} disabled={!sel.length} onClick={next}>{idx === RQS.length - 1 ? '記下來，完成' : '記下來，看下一題'}</button>
        <button className={s.w} onClick={() => nav(`${BASE}/find`, { replace: true })}>先跳過，直接找禮儀公司</button>
      </div>
      {diff && <Pop onClose={() => setDiff(false)}><DiffText onClose={() => setDiff(false)} /></Pop>}
      {rest && (
        <Pop>
          <img className={s.popImg} src={harborSm} alt="" />
          <h3 className={s.popH}>這題不容易，謝謝你想過了</h3>
          <p className={s.popP}>剛剛的想法已經存好。要繼續，還是先陪陪{name}？</p>
          <button className={s.o} onClick={() => { setRest(false); setIdx(1) }}>我想繼續</button>
          <button className={s.w} onClick={() => nav(BASE, { replace: true })}>先休息，下次再想</button>
        </Pop>
      )}
    </Shell>
  )
}

// ───── 04 尋找禮儀公司 ─────
export function RiteFind() {
  const nav = useNavigate()
  const { st, name } = useRiteCtx()
  const preset = tagsFromAnswers(st.ans)
  const hasAns = Object.values(st.ans).some((v) => v?.length)
  const [area, setArea] = useState(AREAS[0])
  const [tags, setTags] = useState<string[]>(preset)
  const [pickArea, setPickArea] = useState(false)
  const [kw, setKw] = useState('')
  const go = () => nav(`${BASE}/map?area=${encodeURIComponent(area)}&tags=${encodeURIComponent(tags.join(','))}&kw=${encodeURIComponent(kw)}`)
  const hits = kw.trim() ? RITE_ORGS.filter((o) => o.name.includes(kw.trim()) || o.addr.includes(kw.trim())) : []
  return (
    <div className={s.page}>
      <img className={s.harbor} src={harbor} alt="" aria-hidden />
      <TopBar title="" bg="transparent" />
      <label className={s.search}><input value={kw} placeholder="尋找禮儀公司" onChange={(e) => setKw(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && go()} />{ico('search', 18)}</label>
      {kw.trim() && <div className={s.sugg}>{hits.length ? hits.map((o) => <button key={o.id} onClick={() => nav(`${BASE}/h/${o.id}`)}><b>{o.name}</b><small>{o.dist}・{o.note}</small></button>) : <p>找不到相符的公司，可以按「尋找」看看附近的。</p>}</div>}
      <section className={s.box}>
        <button className={s.areaRow} onClick={() => setPickArea(true)}><b>地區</b><span>{area}{ico('right', 16)}</span></button>
        <h4>希望有的服務（可複選）</h4>
        <div className={s.tags}>{RITE_TAGS.map((t) => <button key={t} className={`${s.tag} ${tags.includes(t) ? s.on : ''}`} aria-pressed={tags.includes(t)} onClick={() => setTags((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]))}>{t}</button>)}</div>
        {hasAns && <small className={s.auto}>已依「為{name}想的事」先幫你選好，可以調整。</small>}
      </section>
      <div className={s.row2}><button className={s.w} onClick={() => setTags([])}>清除</button><button className={s.o} onClick={go}>{ico('search', 18)}尋找</button></div>
      {pickArea && <Pop onClose={() => setPickArea(false)}><div className={s.areaList}>{AREAS.map((a) => <button key={a} className={a === area ? s.on : ''} onClick={() => { setArea(a); setPickArea(false) }}>{a}</button>)}</div></Pop>}
      <BottomNav />
    </div>
  )
}

// ───── 地圖美術（示意）─────
export function MapArt({ pins, cur, route, onPin }: { pins?: { id: string; x: number; y: number }[]; cur?: string; route?: boolean; onPin?: (id: string) => void }) {
  if (route) {
    return (
      <div className={s.map}>
        <svg viewBox="0 0 350 600" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <rect width="350" height="600" fill="#ece4d9" />
          <path d="M270 0h80v200c-30-10-60-40-80-90z" fill="#c5dcb4" />
          <path d="M0 330c70-30 150 20 220-5s90-10 130 5v45c-40-15-90-10-130 10S70 380 0 380z" fill="#b6cfdc" />
          <g fill="#fff"><rect x="85" y="0" width="18" height="600" /><rect x="0" y="230" width="350" height="18" /><rect x="205" y="0" width="14" height="600" /><rect x="0" y="470" width="350" height="16" /></g>
          <path d="M94 520V239h117" fill="none" stroke="#3a5ba8" strokeWidth="6" strokeLinejoin="round" />
          <circle cx="94" cy="525" r="18" fill="#cdd7ea" /><circle cx="94" cy="525" r="8" fill="#3a5ba8" stroke="#fff" strokeWidth="3" />
          <g transform="translate(194 190)"><path d="M17 41S3 26 3 16a14 14 0 0 1 28 0c0 10-14 25-14 25z" fill="#f2b880" /><path d="M17 23s-6-3.300-6-7.300a3.300 3.300 0 0 1 6-1.900 3.300 3.300 0 0 1 6 1.900c0 4-6 7.300-6 7.300z" fill="#fff" /></g>
        </svg>
      </div>
    )
  }
  return (
    <div className={s.map}>
      <svg viewBox="0 0 350 260" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <rect width="350" height="260" fill="#ece4d9" />
        <path d="M270 0h80v120c-30-10-60-30-80-60z" fill="#c5dcb4" />
        <path d="M0 220c70-20 150 20 220-5s90-5 130 10v35H0z" fill="#b6cfdc" />
        <g fill="#fff"><rect x="85" y="0" width="16" height="260" /><rect x="0" y="85" width="350" height="16" /><rect x="205" y="0" width="14" height="260" /><rect x="0" y="170" width="350" height="14" /></g>
        <circle cx="93" cy="205" r="16" fill="#cdd7ea" /><circle cx="93" cy="205" r="7" fill="#3a5ba8" stroke="#fff" strokeWidth="3" />
      </svg>
      {pins?.map((p) => <button key={p.id} className={`${s.pinB} ${p.id === cur ? s.cur : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} onClick={() => onPin?.(p.id)} aria-label="禮儀公司"><svg width="30" height="36" viewBox="0 0 30 36"><path d="M15 35S3 22 3 14a12 12 0 0 1 24 0c0 8-12 21-12 21z" fill={p.id === cur ? '#f2b880' : '#3a6070'} /><path d="M15 20s-5-2.800-5-6.200a2.800 2.800 0 0 1 5-1.600 2.800 2.800 0 0 1 5 1.600c0 3.400-5 6.200-5 6.200z" fill="#fff" /></svg></button>)}
    </div>
  )
}

// ───── 05 地圖結果 ─────
export function RiteMap() {
  const nav = useNavigate()
  const loc = useLocation()
  const q = new URLSearchParams(loc.search)
  const [area, setArea] = useState(q.get('area') || AREAS[0])
  const [tags, setTags] = useState((q.get('tags') || '').split(',').filter(Boolean))
  const kw = q.get('kw') || ''
  const rows = RITE_ORGS.filter((o) => !kw || o.name.includes(kw)).map((o) => ({ o, n: tags.filter((t) => o.tags.includes(t)).length })).filter((x) => !tags.length || x.n > 0).sort((a, b) => b.n - a.n)
  const [cur, setCur] = useState(rows[0]?.o.id ?? '')
  const sel = rows.find((r) => r.o.id === cur) ?? rows[0]
  return (
    <div className={s.page}>
      <TopBar title="" bg="transparent" />
      <label className={s.search}><input readOnly value="" placeholder="尋找禮儀公司" onClick={() => nav(-1)} />{ico('search', 18)}</label>
      <div className={s.chipsX}>
        {area && <button onClick={() => setArea('')}>✕ {area.slice(3)}</button>}
        {tags.map((t) => <button key={t} onClick={() => setTags((l) => l.filter((x) => x !== t))}>✕ {t}</button>)}
      </div>
      <div className={s.mapBox}><MapArt pins={rows.map((r) => ({ id: r.o.id, x: r.o.pin[0], y: r.o.pin[1] }))} cur={sel?.o.id} onPin={setCur} />{sel && <span className={s.pinTag} style={{ left: `${sel.o.pin[0]}%`, top: `${sel.o.pin[1] - 14}%` }}>{sel.o.name}</span>}</div>
      <p className={s.cnt}>離你不遠、符合你想的有 {rows.length} 間</p>
      <div className={s.res}>
        {rows.map(({ o, n }) => (
          <button key={o.id} className={s.resCard} onClick={() => nav(`${BASE}/h/${o.id}`)}>
            <span><b>{o.name}</b><small>{o.dist}・{o.note}</small><em>符合 {n} / {tags.length} 項</em></span><img src={harborSm} alt="" />
          </button>
        ))}
        {!rows.length && <p className={s.cnt}>沒有符合的公司，可以拿掉一些條件再看看。</p>}
      </div>
      <BottomNav />
    </div>
  )
}

// ───── 06 禮儀公司詳情 ─────
export function RiteDetail() {
  const nav = useNavigate()
  const { hid } = useParams()
  const { name, st, ensure } = useRiteCtx()
  const o = RITE_ORGS.find((x) => x.id === hid) ?? RITE_ORGS[0]
  const saved = st.plans.some((p) => p.oid === o.id)
  const [toast, setToast] = useState('')
  const [info, setInfo] = useState<'fire' | 'contract' | null>(null)
  return (
    <Shell onBack={() => nav(-1)} noNav={false}>
      <h1 className={s.dTitle}>{o.name}</h1>
      <section className={s.card}><dl><dt>地址</dt><dd>{o.addr}</dd><dt>聯絡時間</dt><dd>{o.hours}</dd><dt>電話</dt><dd>{o.phone}</dd></dl></section>
      <section className={s.card}>
        <h3>可以幫你和{name}的事</h3>
        {o.help.map(([t, d]) => <div key={t} className={s.helpRow}><span><b>{t}</b><small>{d}</small></span>{t === '單獨火化' && <button className={s.infoB} aria-label="這是什麼" onClick={() => setInfo('fire')}>{ico('info')}</button>}</div>)}
        <small className={s.src}>資料來源：公司認領・使用者標記</small>
      </section>
      <button className={s.contract} onClick={() => setInfo('contract')}>{ico('doc')}<span><b>費用和合約，不用當天決定</b><small>看看可以先要求哪些資料</small></span>{ico('right', 18)}</button>
      <div className={s.dock2}>
        {saved ? <button className={s.o} onClick={() => setToast('已經在禮儀規劃裡了')}>{ico('check', 18)}已加入規劃</button> : <button className={s.o} onClick={() => { ensure(o); setToast('已加入禮儀規劃') }}>{ico('plus', 18)}加入規劃</button>}
        <button className={s.w} onClick={() => nav(`${BASE}/write/${ensure(o)}`)}>{ico('doc', 18)}準備拜訪</button>
      </div>
      {info === 'fire' && <Pop onClose={() => setInfo(null)}><DiffText onClose={() => setInfo(null)} /></Pop>}
      {info === 'contract' && <Pop onClose={() => setInfo(null)}><div className={s.diff}><h3>可以先要求這些資料</h3><ul><li>服務項目與價格明細（含接送、火化、安放）</li><li>哪些是一定要的、哪些可以不選</li><li>之後可能追加的費用</li><li>合約內容，可以先拿回家慢慢看</li></ul><p className={s.dim}>不用當天決定，也可以請家人一起看。</p><button className={s.popClose} onClick={() => setInfo(null)}>知道了</button></div></Pop>}
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
    </Shell>
  )
}

// ───── 07 整理想問的事 ─────
export function RiteWrite() {
  const nav = useNavigate()
  const { pid } = useParams()
  const { name, st, patch } = useRiteCtx()
  const plan = st.plans.find((p) => p.id === pid)
  const [text, setText] = useState(plan?.notes ?? '')
  const [busy, setBusy] = useState(false)
  const [eg, setEg] = useState(false)
  const { requestLeave, dialog } = useLeaveGuard(text.trim() !== (plan?.notes ?? '').trim(), () => nav(-1))
  if (!plan) return null
  const ph = `你希望那天是什麼樣子？\n有沒有想放在牠身邊的東西？\n什麼事情最讓你擔心？\n（寫一句話也可以）`
  const ask = () => { setBusy(true); setTimeout(() => { patch(plan.id, { notes: text, questions: makeRiteQuestions(text, name) }); setBusy(false); nav(`${BASE}/prep/${plan.id}`, { replace: true }) }, 1500) }
  return (
    <Shell onBack={requestLeave}>
      {dialog}
      <div className={s.writeH}><span className={s.hIc}>{ico('heart', 24)}</span><h1>有什麼放在心上的事嗎？</h1><p>想到什麼就寫什麼，不用完整。AI 會幫你整理成拜訪時可以問的問題。</p></div>
      <div className={s.ta}><textarea value={text} maxLength={1000} placeholder={ph} onChange={(e) => setText(e.target.value)} /></div>
      <div className={s.sug}><span>可以寫寫看：</span>{['陪在身邊', '帶牠回家', '費用', '紀念物'].map((k) => <button key={k} onClick={() => setText((t) => (t ? t + '\n' : '') + k + '：')}>{k}</button>)}</div>
      <div className={s.dock}>
        <button className={s.o} disabled={!text.trim()} onClick={ask}>{ico('spark', 18)}寫好了，請 AI 整理</button>
        <button className={s.w} onClick={() => setEg(true)}>不知道怎麼開始寫，看範例</button>
      </div>
      {eg && <Pop onClose={() => setEg(false)}><div className={s.diff}><h3>範例</h3><p>「我希望那天可以陪在牠身邊，不要太匆忙。想帶牠回家，也想留一撮毛。費用怕之後被追加，想先問清楚。」</p><button className={s.o} onClick={() => { setText('我希望那天可以陪在牠身邊，不要太匆忙。想帶牠回家，也想留一撮毛。費用怕之後被追加，想先問清楚。'); setEg(false) }}>用這段當開頭</button><button className={s.w} onClick={() => setEg(false)}>我自己寫</button></div></Pop>}
      {busy && <Loading variant="overlay" label="AI 整理中•••" />}
    </Shell>
  )
}

// ───── 08 拜訪前的準備 ─────
export function RitePrep() {
  const nav = useNavigate()
  const { pid } = useParams()
  const { name, st, patch } = useRiteCtx()
  const plan = st.plans.find((p) => p.id === pid)
  const [adding, setAdding] = useState(false)
  const [nq, setNq] = useState('')
  const [toast, setToast] = useState('')
  useEffect(() => { if (plan && !plan.questions.length) patch(plan.id, { questions: makeRiteQuestions(plan.notes, name) }) }, [plan?.id]) // eslint-disable-line
  if (!plan) return null
  const invite = async () => {
    const text = `我想去「${plan.name}」了解${name}道別的準備。地址：${plan.addr}，聯絡時間：${plan.hours}。可以陪我去嗎？`
    try { if (navigator.share) { await navigator.share({ text }); return } await navigator.clipboard.writeText(text); setToast('已複製地點與時間，可以貼給家人或朋友') } catch { setToast('已準備好邀請文字') }
  }
  return (
    <Shell title="拜訪前的準備" onBack={() => nav(-1)}>
      <div className={s.invite}><span className={s.liIc}>{ico('people')}</span><span className={s.liTx}><b>找個人陪你去</b><small>把地點和時間傳給家人或朋友</small></span><button onClick={invite}>邀請</button></div>
      <h3 className={s.aiH}>{ico('spark', 16)}可以問問看</h3>
      <div className={s.qs}>{plan.questions.map((q, i) => <div key={q.id} className={s.q}><em>{i + 1}</em><div><b>{q.cat}</b><p>{q.q}</p></div></div>)}</div>
      <button className={s.dashBtn} style={{ margin: '12px 20px 0' }} onClick={() => setAdding(true)}>{ico('plus', 18)}加上自己的問題</button>
      <div className={s.dock}>
        <button className={s.o} onClick={() => { window.open(mapUrl(plan.name, plan.addr), '_blank', 'noopener'); nav(`${BASE}/arrive/${plan.id}`, { replace: true, state: { just: true } }) }}>{ico('nav', 18)}出發，開啟地圖</button>
        <button className={s.w} onClick={() => { setToast('已存起來，之後再去'); setTimeout(() => nav(BASE, { replace: true }), 900) }}>先存起來，改天再去</button>
      </div>
      {adding && <Pop onClose={() => setAdding(false)}><div className={s.diff}><h3>加上自己的問題</h3><textarea className={s.inp} rows={3} value={nq} onChange={(e) => setNq(e.target.value)} placeholder="例如：可以先參觀道別的空間嗎？" /><button className={s.o} onClick={() => { if (nq.trim()) patch(plan.id, (p) => ({ questions: [...p.questions, { id: uid(), cat: '我的問題', q: nq.trim(), checked: false, a: '' }] })); setNq(''); setAdding(false) }}>加入</button></div></Pop>}
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
    </Shell>
  )
}

// ───── 09 導航（連結 Google 地圖；到達以模擬）─────
// ───── 10／10a 到了之後・電話詢問：記下回答 ─────
function QA({ plan, ph, patch }: { plan: RitePlan; ph: string; patch: (id: string, f: (p: RitePlan) => Partial<RitePlan>) => void }) {
  const setQ = (id: string, g: Partial<RitePlan['questions'][0]>) => patch(plan.id, (p) => ({ questions: p.questions.map((q) => (q.id === id ? { ...q, ...g } : q)) }))
  return <div className={s.qas}>{plan.questions.map((q) => (
    <div key={q.id} className={s.qa}>
      <label className={s.qaT}><input type="checkbox" checked={q.checked} onChange={(e) => setQ(q.id, { checked: e.target.checked })} /><b>{q.cat}</b></label>
      <p>{q.q}</p><textarea className={s.inp} rows={1} placeholder={ph} value={q.a} onChange={(e) => setQ(q.id, { a: e.target.value })} />
    </div>))}</div>
}
export function RiteArrive() {
  const nav = useNavigate()
  const { pid } = useParams()
  const { name, st, patch } = useRiteCtx()
  const plan = st.plans.find((p) => p.id === pid)
  const loc = useLocation()
  const [banner, setBanner] = useState(() => !!(loc.state as { just?: boolean } | null)?.just)
  useEffect(() => { if (plan && !plan.questions.length) patch(plan.id, { questions: makeRiteQuestions(plan.notes, name) }) }, [plan?.id]) // eslint-disable-line
  if (!plan) return null
  return (
    <Shell onBack={() => nav(BASE, { replace: true })} noNav={false}>
      {banner && <ArriveBanner name={plan.name} color="#3a6070" bg="#eaf1f4" onClick={() => { setBanner(false); nav(loc.pathname, { replace: true, state: null }); nav(`${BASE}/card/${plan.id}`, { state: { from: 'arrive' } }) }} />}
      {!banner && <div className={s.where}><span className={s.liIc}>{ico('pin')}</span><span><small>你到了，先深呼吸一下</small><b>{plan.name}</b></span></div>}
      <h3 className={s.aiH}>{ico('doc', 16)}想記的時候再記就好</h3>
      <QA plan={plan} ph="你的感覺／對方的回答" patch={patch} />
      <div style={{ height: 150 }} />
      <div className={s.dock}><button className={s.o} onClick={() => nav(`${BASE}/record/${plan.id}`, { replace: true })}>{ico('check', 18)}看完了，整理一下</button><button className={s.w} onClick={() => nav(BASE, { replace: true })}>先不記</button></div>
    </Shell>
  )
}
export function RiteCall() {
  const nav = useNavigate()
  const { pid } = useParams()
  const { name, st, patch } = useRiteCtx()
  const plan = st.plans.find((p) => p.id === pid)
  useEffect(() => { if (plan && !plan.questions.length) patch(plan.id, { questions: makeRiteQuestions(plan.notes, name).slice(1, 3) }) }, [plan?.id]) // eslint-disable-line
  if (!plan) return null
  return (
    <Shell title="電話詢問" onBack={() => nav(-1)} noNav={false}>
      <div className={s.where}><span className={s.liIc}>{ico('phone')}</span><span><small>{plan.phone}</small><b>{plan.name}</b></span><a className={s.callB} href={telHref(plan.phone)}>撥打</a></div>
      <div className={s.say}><small>不知道怎麼開口，可以這樣說</small><p>「你好，我想先了解你們的服務，家裡的毛孩年紀大了。」</p></div>
      <h3 className={s.aiH}>{ico('doc', 16)}想記的時候再記就好</h3>
      <QA plan={plan} ph="對方的回答" patch={patch} />
      <div style={{ height: 150 }} />
      <div className={s.dock}><button className={s.o} onClick={() => nav(`${BASE}/record/${plan.id}`, { replace: true })}>{ico('check', 18)}講完了，整理一下</button><button className={s.w} onClick={() => nav(BASE, { replace: true })}>今天先不打</button></div>
    </Shell>
  )
}

// ───── 11 記下感覺 ─────
export function RiteRecord() {
  const nav = useNavigate()
  const { pid } = useParams()
  const { name, pet, st, patch } = useRiteCtx()
  const plan = st.plans.find((p) => p.id === pid)
  const [d, setD] = useState<RitePlan | null>(plan ?? null)
  const [done, setDone] = useState(false)
  const [saved, setSaved] = useState(false)
  const { requestLeave, dialog } = useLeaveGuard(!!plan && !!d && !saved && (['feeling', 'help', 'fee', 'contract', 'thoughts'] as const).some((k) => d[k] !== plan[k]), () => nav(-1))
  if (!plan || !d) return null
  const set = (p: Partial<RitePlan>) => setD((o) => (o ? { ...o, ...p } : o))
  const save = () => { setSaved(true); patch(plan.id, { feeling: d.feeling, help: d.help, fee: d.fee, contract: d.contract, thoughts: d.thoughts, visits: plan.visits + 1 }); setDone(true) }
  const award = () => { awardProp('rite', plan.name, plan.id) }
  return (
    <Shell title="記下感覺" onBack={requestLeave} noNav={false}>
      {dialog}
      <div className={s.okBan}><span className={s.ck}>{ico('check', 16)}</span><span><b>剛剛的問題和回答都存好了</b><small>之後看紀錄時可以再看一次</small></span></div>
      <h3 className={s.feelH}>把{name}交給這裡，你覺得…</h3>
      <div className={s.feels}>{FEELINGS.map((f) => <button key={f} className={d.feeling === f ? s.on : ''} aria-pressed={d.feeling === f} onClick={() => set({ feeling: d.feeling === f ? '' : f })}>{f}</button>)}</div>
      <section className={s.form}>
        <label>可以幫忙的事</label><input className={s.inp} value={d.help} onChange={(e) => set({ help: e.target.value })} />
        <label>費用範圍</label><input className={s.inp} value={d.fee} placeholder="例：公司報價" onChange={(e) => set({ fee: e.target.value })} />
        <label>合約</label><input className={s.inp} value={d.contract} placeholder="例：已拿回家看，日期前回覆" onChange={(e) => set({ contract: e.target.value })} />
        <label>我的想法</label><textarea className={s.inp} rows={3} value={d.thoughts} onChange={(e) => set({ thoughts: e.target.value })} />
      </section>
      <div style={{ height: 110 }} />
      <div className={s.dock}><button className={s.o} onClick={save}>{ico('check', 18)}存起來</button></div>
      {done && (
        <Pop>
          <h3 className={s.popH}>今天做到這裡，就很好了</h3>
          <p className={s.popP}>你為{pet?.name ?? '毛孩'}多準備了一件事。{peekProp('rite', plan.id) ? '' : '我們也幫你收好了一張卡，想看的時候再打開。'}</p>
          {peekProp('rite', plan.id)
            ? <button className={s.o} onClick={() => nav(BASE, { replace: true })}>回禮儀規劃</button>
            : <><button className={s.o} onClick={() => nav(`${BASE}/card/${plan.id}`, { replace: true })}>現在看看</button>
              <button className={s.w} onClick={() => { award(); nav(BASE, { replace: true }) }}>先收著，去陪{name}</button></>}
        </Pop>
      )}
    </Shell>
  )
}

// ───── 看紀錄 ─────
export function RiteView() {
  const nav = useNavigate()
  const { pid } = useParams()
  const { st, patch } = useRiteCtx()
  const plan = st.plans.find((p) => p.id === pid)
  const [edit, setEdit] = useState(false)
  const [d, setD] = useState<RitePlan | null>(plan ?? null)
  const [askDel, setAskDel] = useState(false)
  const keys = ['feeling', 'help', 'fee', 'contract', 'thoughts'] as const
  const dirty = !!plan && !!d && edit && (keys.some((k) => d[k] !== plan[k]) || d.questions.some((q, i) => q.a !== plan.questions[i]?.a))
  const { requestLeave, dialog } = useLeaveGuard(dirty, () => nav(-1))
  if (!plan || !d) return null
  const set = (x: Partial<RitePlan>) => setD((o) => (o ? { ...o, ...x } : o))
  const save = () => { patch(plan.id, { feeling: d.feeling, help: d.help, fee: d.fee, contract: d.contract, thoughts: d.thoughts, questions: d.questions }); setEdit(false) }
  const del = () => { patch(plan.id, { feeling: '', help: '', fee: '', contract: '', thoughts: '', visits: 0, questions: plan.questions.map((q) => ({ ...q, checked: false, a: '' })) }); nav(BASE, { replace: true }) }
  const row = (k: string, v: string) => <><label>{k}</label><div className={s.val}>{v || '—'}</div></>
  const inp = (k: string, key: 'help' | 'fee' | 'contract' | 'thoughts') => <><label>{k}</label><textarea className={s.inp} rows={2} value={d[key]} onChange={(e) => set({ [key]: e.target.value })} /></>
  const act = edit
    ? <button className={s.recAct} onClick={save} aria-label="儲存"><SaveCheckIcon /></button>
    : <span className={s.recActs}><button className={s.recAct} onClick={() => { setD(plan); setEdit(true) }} aria-label="修改"><PencilIcon width={20} height={20} /></button><button className={s.recAct} onClick={() => setAskDel(true)} aria-label="刪除"><TrashIcon width={22} height={22} /></button></span>
  return (
    <Shell title={`${plan.name}的紀錄`} onBack={requestLeave} noNav={false} right={act}>
      <section className={s.form}>
        {edit ? <><label>感覺</label><div className={s.feels} style={{ margin: 0 }}>{FEELINGS.map((x) => <button key={x} className={d.feeling === x ? s.on : ''} onClick={() => set({ feeling: d.feeling === x ? '' : x })}>{x}</button>)}</div>{inp('可以幫忙的事', 'help')}{inp('費用範圍', 'fee')}{inp('合約', 'contract')}{inp('我的想法', 'thoughts')}</>
          : <>{row('感覺', plan.feeling)}{row('可以幫忙的事', plan.help)}{row('費用範圍', plan.fee)}{row('合約', plan.contract)}{row('我的想法', plan.thoughts)}</>}
      </section>
      <h3 className={s.aiH}>{ico('doc', 16)}提問與回答</h3>
      {(edit ? d : plan).questions.map((q, i) => <div key={q.id} className={s.qa} style={{ margin: '0 20px 10px' }}><b>{q.checked ? '☑' : '☐'} {q.cat}</b><p>{q.q}</p>{edit ? <textarea className={s.inp} rows={2} value={q.a} onChange={(e) => set({ questions: d.questions.map((x, k) => (k === i ? { ...x, a: e.target.value } : x)) })} /> : <div className={s.val}>{q.a || '（尚未記錄）'}</div>}</div>)}
      <div style={{ height: 120 }} />
      {dialog}
      {askDel && <DangerConfirm title="要刪除這份紀錄嗎？" body="拜訪紀錄與提問回答會被清空，無法復原。" yesLabel="刪除" onNo={() => setAskDel(false)} onYes={del} />}
    </Shell>
  )
}

// ───── 12／13 收好的卡・道具卡內容 ─────
export function RiteCard() {
  const nav = useNavigate()
  const fromArrive = (useLocation().state as { from?: string } | null)?.from === 'arrive'
  const home = () => nav(fromArrive ? `${BASE}/arrive/${pid}` : BASE, { replace: true })
  const { pid } = useParams()
  const { name, st } = useRiteCtx()
  const plan = st.plans.find((p) => p.id === pid)
  const [got, setGot] = useState(() => peekProp('rite', pid ?? ''))
  const [flip, setFlip] = useState(() => !!got)
  const [light, setLight] = useState(false)
  const nextNo = got?.no ?? CATALOG.rite.find((c) => !loadGot().some((g) => g.cat === 'rite' && g.no === c.no))?.no ?? '06'
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const open = () => {
    if (flip || light) return
    setLight(true)
    timers.current.push(window.setTimeout(() => { setGot(awardProp('rite', plan?.name ?? '禮儀公司', pid ?? '') ?? CATALOG.rite[CATALOG.rite.length - 1]); setFlip(true) }, 1100))
  }
  const stash = () => { awardProp('rite', plan?.name ?? '禮儀公司', pid ?? ''); home() }
  const prop = got ?? CATALOG.rite[0]
  return (
    <div className={`${s.page} ${s.cardPg} ${light ? s.lit : ''}`}>
      <TopBar title="" bg="transparent" onBack={() => (flip ? home() : stash())} />
      {!flip ? <div className={s.cHead}><h2>為{name}收好的<br />一張道具卡</h2><p>準備好的時候，再輕輕翻開</p></div>
        : <div className={s.cHead}><h2>{prop.name}</h2><span className={s.inBox}>{ico('check', 14)}已放進道具箱</span></div>}
      <div className={s.stage}>
        <div className={`${s.flip} ${flip ? s.f : ''} ${light && !flip ? s.pause : ''}`} onClick={open} role="button" aria-label="輕輕翻開">
          <div className={`${s.face} ${s.cBack}`}><span className={s.cBadge}>禮儀道具卡</span><img src={harborSm} alt="" /><b>NO.{nextNo}</b><small>可以先收著，不急著看</small></div>
          <div className={`${s.face} ${s.cFront}`}>
            <div className={s.cArt}><span>{prop.tag}</span><img src={prop.img} alt="" /></div>
            {([['它是什麼？', prop.what], ['什麼時候準備？', prop.when], ['怎麼準備？', prop.how ?? ''], ['大概多少錢？', prop.price]] as const).map(([t, x]) => <div key={t}><h5><i />{t}</h5><p>{x}</p></div>)}
          </div>
        </div>
      </div>
      <div className={s.dock}>
        {!flip ? <><button className={s.o} onClick={open}>輕輕翻開</button><button className={s.w} onClick={stash}>先放進道具箱</button></>
          : <><button className={s.o} onClick={home}>{fromArrive ? '回到記錄' : '回禮儀規劃'}</button><button className={s.w} onClick={() => nav('/props')}>去道具箱看看</button></>}
      </div>
      <BottomNav />
    </div>
  )
}

// ───── 14 現在需要協助 ─────
export function RiteHelp() {
  const nav = useNavigate()
  const { name, st } = useRiteCtx()
  const [toast, setToast] = useState('')
  const first = st.plans[0]
  const steps: [string, string, ReactNode?][] = [
    ['讓牠安靜地躺著', '放在涼爽的地方，輕輕蓋上毯子。先不要洗澡，也不用包緊。'],
    ['告訴一個人', '打給家人或朋友，請他陪你。'],
    ['聯絡可以接牠的地方', '禮儀公司或動物醫院都可以先協助安放。天氣熱時，盡早聯絡。', <button key="n" className={s.stepLink} onClick={() => nav(`${BASE}/find`)}>{ico('pin', 16)}看附近的禮儀公司</button>],
    ['之後再辦登記', '一個月內註銷' + name + '的寵物登記。可以請禮儀公司協助，時間到了我們會提醒你。'],
  ]
  return (
    <Shell onBack={() => nav(-1)} noNav>
      <div className={s.hHead}><h1>先陪陪牠，其他的我們慢慢來</h1><p>不用急著做決定。照順序看，一次做一件就好。</p></div>
      <div className={s.steps}>{steps.map(([t, d, x], i) => <div key={t} className={s.step}><em>{i + 1}</em><div><b>{t}</b><p>{d}</p>{x}</div></div>)}</div>
      <div style={{ height: 150 }} />
      <div className={s.dock} style={{ bottom: 24 }}>
        <button className={s.o} onClick={() => (first ? (window.location.href = telHref(first.phone)) : setToast('還沒有收藏的禮儀公司，先看看附近的吧'))}>{ico('phone', 18)}聯絡已收藏的禮儀公司</button>
        <button className={s.w} onClick={() => nav('/sky/respite')}>我想調適一下心情</button>
      </div>
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
    </Shell>
  )
}
