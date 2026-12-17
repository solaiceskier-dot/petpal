import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useStored, uid } from '../../data/storage'
import { useActivePetId } from '../../data/game'
import { useSeen } from '../../state/progress'
import { compressImage } from '../../components/Photo'
import { host } from '../../components/portal'
import TopBar from '../../components/TopBar'
import BottomNav from '../../components/BottomNav'
import Toast from '../../components/Toast'
import DangerConfirm from '../../components/DangerConfirm'
import StarIcon from '../../components/StarIcon'
import SortableList from '../../components/SortableList'
import useLeaveGuard from '../../components/useLeaveGuard'
import usePhoneSize from '../../components/usePhoneSize'
import { ChevronDownIcon, PencilIcon, PlusCircleIcon, SaveCheckIcon, TrashIcon, UploadIcon } from '../../components/Icons'
import ArriveBanner from '../../components/ArriveBanner'
import CardPage from '../props/CardPage'
import { countMind } from '../props/catalog'
import dogImg from '../../assets/me/dog.jpg'
import park1 from '../../assets/v2/park1.jpg'
import park2 from '../../assets/v2/park2.jpg'
import s from './sky.module.css'

export type Kind = 'memory' | 'places' | 'respite'
interface Mem { id: string; date: string; text: string; img: string }
interface Item { id: string; sub?: 'thing' | 'place'; title: string; text: string; img: string; address: string; caution: string; mems: Mem[]; visited?: boolean }
const blank = (title = '', sub?: 'thing' | 'place'): Item => ({ id: uid(), sub, title, text: '', img: '', address: '', caution: '', mems: [] })

const CFG = {
  memory: { name: '回憶', unit: '回憶', popup: '你成功收藏了一則回憶！', phText: '慢慢回憶，寫下心裡的話吧！', options: ['第一次見面', '第一次一起回家', '第一次出遠門', '自訂'], seeds: ['第一次出遠門', '最開心的時刻'], newTitle: '新的回憶' },
  places: { name: '地點', unit: '地點', popup: '你成功收藏了一個地點！', phText: '寫下專屬於這裡的回憶吧！', options: ['家附近的公園', '第一次出遠門的地方', '讓人平靜的地方', '自訂'], seeds: ['第一次出遠門的地方', '讓人平靜的地方'], newTitle: '新的地點' },
  respite: { name: '喘息', unit: '旅程', popup: '你成功收藏了一個旅程！', phText: '寫下給自己的提醒吧！', options: ['做一件事', '去一個地方', '自訂'], seeds: ['令人平靜的地點', '降低壓力的活動'], newTitle: '新的旅程' },
} as const

const fmtShort = (d: string) => { const m = d.match(/^\d{4}-(\d{2})-(\d{2})$/); return m ? `${m[1]}/${m[2]}` : d }
const fmtFull = (d: string) => d.replace(/-/g, '/')
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const hasContent = (i: Item) => !!(i.text.trim() || i.img)
const STAR_COLS = ['#fff5cb', '#fffcff', '#fefff5', '#f1f8ad', '#f3ffde', '#fffed4']
const StarsBlock = () => (
  <>
    <StarIcon color="#fefff5" size={34} rotate={-18} style={{ position: 'absolute', left: 6, top: 96 }} />
    <StarIcon color="#fffed4" size={56} rotate={81} style={{ position: 'absolute', left: 38, top: 84 }} />
    <StarIcon color="#f3ffde" size={46} rotate={61} style={{ position: 'absolute', left: 116, top: 108 }} />
    <StarIcon color="#fffcff" size={40} rotate={41} style={{ position: 'absolute', left: 168, top: 80 }} />
    <StarIcon color="#fff5cb" size={62} rotate={52} style={{ position: 'absolute', right: 6, top: 96 }} />
    <StarIcon color="#f1f8ad" size={44} rotate={-6} style={{ position: 'absolute', right: 34, top: 40 }} />
  </>
)
const ArtBlock = ({ kind, photo, fly }: { kind: Kind; photo?: string; fly?: boolean }) => (
  <div className={s.polaroid}>
    <div className={s.fr} style={photo ? { backgroundImage: `url(${photo})` } : undefined}>
      {!photo && kind === 'places' && <div className={s.ln} style={{ background: 'linear-gradient(160deg,transparent 40%,#8dbb88 41%)' }} />}
      {!photo && kind === 'respite' && <div className={s.ln} style={{ background: 'linear-gradient(180deg,#ffbea3 0 30%,#fbd89f 30% 60%,#fff2c0 60%)' }} />}
    </div>
    {kind === 'memory' && <span className={`${s.ps} ${fly ? s.flyUp : ''}`}><StarIcon color="#f1f8ad" size={46} rotate={-6} glow="#f1f8ad" /></span>}
  </div>
)

/** 星空區：依星星數量排出不重疊的位置，數量越多星星越小 */
const SKY_H = 150
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x) }
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
function layoutStars(n: number, W: number) {
  const pad = 14, innerW = Math.max(120, W - pad * 2)
  let size = 46, cols = 1, rows = 1
  for (; size >= 18; size -= 2) { cols = Math.max(1, Math.floor(innerW / (size * 1.5))); rows = Math.max(1, Math.floor(SKY_H / (size * 1.32))); if (cols * rows >= n) break }
  size = Math.max(size, 18)
  const cap = cols * rows, cw = innerW / cols, ch = SKY_H / rows
  let k = 7; while (gcd(k, cap) !== 1) k += 2
  const start = Math.floor(cap / 2)
  return Array.from({ length: n }, (_, i) => {
    const c = (start + i * k) % cap, col = c % cols, row = Math.floor(c / cols)
    const jx = (rnd(i, 1) - 0.5) * Math.max(0, cw - size * 1.1), jy = (rnd(i, 2) - 0.5) * Math.max(0, ch - size * 1.05)
    return { x: pad + (col + 0.5) * cw - size / 2 + jx, y: (row + 0.5) * ch - (size * 0.96) / 2 + jy, size, c: STAR_COLS[i % STAR_COLS.length], r: Math.round((rnd(i, 3) - 0.5) * 50) }
  })
}

function Overlay({ children, onClose, kind }: { children: ReactNode; onClose?: () => void; kind: Kind }) {
  return createPortal(<div className={`${s.back} ${s[kind]}`} onClick={onClose}><div onClick={(e) => e.stopPropagation()} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>{children}</div></div>, host())
}

function Upload({ value, onChange, h = 140 }: { value: string; onChange: (v: string) => void; h?: number }) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <button type="button" className={s.up} style={{ height: h }} onClick={() => ref.current?.click()} aria-label="上傳照片">
      {value ? <img src={value} alt="" /> : <UploadIcon />}
      {value && <b onClick={(e) => { e.stopPropagation(); onChange('') }} aria-label="移除照片">×</b>}
      <input ref={ref} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onChange(await compressImage(f, 720)) }} />
    </button>
  )
}

function TitlePill({ value, onChange, ph, cls = s.title }: { value: string; onChange: (v: string) => void; ph?: string; cls?: string }) {
  return <input className={cls} value={value} placeholder={ph} maxLength={20} onChange={(e) => onChange(e.target.value)} style={{ width: `calc(${Math.max(5, [...(value || ph || '')].length) * 1.05}em + 30px)` }} />
}

const Theme = ({ kind, children, cls = '' }: { kind: Kind; children: ReactNode; cls?: string }) => <div className={`${cls} ${s[kind]}`} style={{ display: 'contents' }}>{children}</div>
void Theme

// ───────── 引導（首次進入才出現）─────────
function Select({ options, value, onChange, custom, onCustom, ph }: { options: readonly string[]; value: string; onChange: (v: string) => void; custom: string; onCustom: (v: string) => void; ph: string }) {
  const [open, setOpen] = useState(false)
  const isCustom = value === '自訂'
  return (
    <div className={s.sel}>
      {isCustom
        ? <input className={s.pill} autoFocus value={custom} maxLength={20} placeholder={ph} onChange={(e) => onCustom(e.target.value)} aria-label="自訂內容" />
        : <div className={s.pill}>{value}</div>}
      <button type="button" className={s.chev} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="展開選單"><ChevronDownIcon width={18} height={18} style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform .15s' }} /></button>
      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 4 }} onClick={() => setOpen(false)} />
          <div className={s.menu} role="listbox">
            {options.map((o) => <button key={o} className={o === value ? s.on : ''} onClick={() => { onChange(o); setOpen(false) }}>{o}</button>)}
          </div>
        </>
      )}
    </div>
  )
}

function Guide({ kind, onFinish, onDone }: { kind: Kind; onFinish: (item: Item) => void; onDone: () => void }) {
  const c = CFG[kind]
  const [step, setStep] = useState(1)
  const [out, setOut] = useState(false)
  const [choice, setChoice] = useState<string>(c.options[0])
  const [d, setD] = useState<Item>(blank())
  const [customText, setCustomText] = useState('')
  const [fly, setFly] = useState(false)
  const total = kind === 'respite' ? 5 : 4
  const go = (n: number) => { setOut(true); setTimeout(() => { setStep(n); setOut(false) }, 240) }
  const custom = choice === '自訂'
  const sub: 'thing' | 'place' | undefined = kind === 'respite' ? (choice === '去一個地方' ? 'place' : 'thing') : undefined
  const pick = (v: string) => { setChoice(v) }
  const finish = () => { onFinish({ ...d, sub, title: d.title.trim() || customText.trim() || (custom ? c.newTitle : choice) }); go(total) }
  const set = (p: Partial<Item>) => setD((o) => ({ ...o, ...p }))
  const startTitle = () => { if (!custom) set({ title: choice }); else set({ title: customText.trim() }) }

  let body: ReactNode
  if (step === 1) {
    body = kind === 'memory' ? (
      <><div className={s.mid}><h2 className={s.gt}>還記得你與毛孩<br />第一次相遇嗎？</h2>
        <p className={s.gp}>研究指出，寵物長照、臨終經驗深深影響飼主對毛孩生命週期的想法與感覺，甚至更甚多年的相處經驗。</p>
        <p className={s.gp} style={{ marginTop: 16 }}>不過，我們也可以藉這個時刻回想與毛孩共同生活的起點，有助於我們更全面理解、記憶牠們的生命週期。</p>
        <p className={s.gp} style={{ marginTop: 16 }}>回想第一次見面、第一次一起回家、第一次惹你生氣、最開心、玩最瘋的時刻，用照片和文字記錄美好的點點滴滴！</p></div>
        <button className={s.cta} onClick={() => go(2)}>開始回憶</button></>
    ) : kind === 'places' ? (
      <><div className={s.mid}><h2 className={s.gt}>年紀大了，<br />還是想跟你一起出門玩</h2>
        <p className={s.gp}>毛孩老了，或許不像以前那樣精力滿滿，但還是可以享受出門玩耍的樂趣喔！從熟悉的地點開始，回味以前發生的種種，一起創造新的老年回憶。</p>
        <p className={s.gp}>適時規劃出門玩的行程，也可以讓毛孩不會覺得每次出門、搭車就是去看醫生，藉此降低焦慮與恐懼感。</p></div>
        <button className={s.cta} onClick={() => go(2)}>開始規劃</button></>
    ) : (
      <><div className={s.mid}><h2 className={s.gt}>別忘了，<br />你的生活與心情也很重要</h2>
        <p className={s.gp}>照顧毛孩的日子裡，別忘了留點時間給自己。先記下幾個喜歡的活動和地點，需要休息時，點進來就可以挑一件事做。</p>
        <p className={s.gp}>充飽電後，不妨留下一點紀錄，讓未來的你知道自己值得休息的時光。</p></div>
        <button className={s.cta} onClick={() => go(2)}>開始規劃</button></>
    )
  } else if (step === 2) {
    body = (
      <><div className={s.mid} style={{ justifyContent: 'flex-start', paddingTop: 128 }}>
        <h2 className={`${s.gt} ${s.sm}`}>{kind === 'memory' ? '我想回憶……' : kind === 'places' ? '我想去……' : '這是一趟什麼樣的旅程？'}</h2>
        <Select options={c.options} value={choice} onChange={pick} custom={customText} onCustom={setCustomText} ph={kind === 'memory' ? '輸入想回憶的事' : kind === 'places' ? '輸入想去的地方' : '輸入旅程類型'} /></div>
        <button className={s.cta} onClick={() => { startTitle(); go(3) }}>確認</button></>
    )
  } else if (step === 3 && kind === 'respite') {
    body = (
      <><div className={s.mid} style={{ justifyContent: 'flex-start', paddingTop: 128 }}>
        <h2 className={`${s.gt} ${s.sm}`}>幫旅程取個名字</h2>
        <div style={{ marginTop: 22 }}><TitlePill cls={s.pill} value={d.title} ph={custom ? '替旅程取個名字' : choice} onChange={(v) => set({ title: v })} /></div></div>
        <button className={s.cta} onClick={() => { if (!d.title.trim()) set({ title: custom ? customText.trim() : choice }); go(4) }}>確認</button></>
    )
  } else if ((step === 3 && kind !== 'respite') || (step === 4 && kind === 'respite')) {
    const isRes = kind === 'respite'
    body = (
      <><div className={s.mid} style={{ justifyContent: 'flex-start', paddingTop: isRes ? 118 : 92 }}>
        <h2 className={`${s.gt} ${s.sm}`}>{kind === 'memory' ? '上傳照片，寫下心裡的話' : '記下資訊，未來隨時出發'}</h2>
        <div className={s.fcard}>
          {custom && kind !== 'respite' ? <TitlePill value={d.title} ph="替它取個名字" onChange={(v) => set({ title: v })} /> : <h3>{d.title || choice}</h3>}
          {kind === 'memory' && <><div style={{ height: 6 }} /><Upload value={d.img} onChange={(v) => set({ img: v })} h={176} /><label className={s.fl}>心裡的話</label><textarea className={s.in} rows={3} value={d.text} onChange={(e) => set({ text: e.target.value })} /></>}
          {kind === 'places' && <><label className={s.fl}>地址</label><input className={s.in} value={d.address} onChange={(e) => set({ address: e.target.value })} /><label className={s.fl}>特別的回憶</label><textarea className={s.in} rows={2} value={d.text} onChange={(e) => set({ text: e.target.value })} /><label className={s.fl}>注意事項</label><textarea className={s.in} rows={2} value={d.caution} onChange={(e) => set({ caution: e.target.value })} /></>}
          {isRes && <>{sub === 'place' && <><label className={s.fl}>地址</label><input className={s.in} value={d.address} onChange={(e) => set({ address: e.target.value })} /></>}<label className={s.fl}>給自己的提醒</label><textarea className={s.in} rows={3} value={d.text} onChange={(e) => set({ text: e.target.value })} /></>}
        </div></div>
        <button className={s.cta} onClick={finish}>收藏</button></>
    )
  } else {
    body = (
      <div className={s.mid} onClick={() => { if (fly) return; if (kind === 'memory') { setFly(true); setTimeout(onDone, 750) } else onDone() }} style={{ cursor: 'pointer' }}>
        <h2 className={`${s.gt} ${s.sm}`} style={{ marginTop: -28 }}>{c.popup}</h2>
        <ArtBlock kind={kind} photo={kind === 'memory' ? d.img || dogImg : undefined} fly={fly} />
        {kind === 'memory' && <><p className={s.gp} style={{ marginTop: 26 }}>你可以隨時在這裡查看你收藏的回憶，並定期新增新的回憶，留下與毛孩的點點滴滴。</p><p className={s.gp}>收藏的記憶越來越多，銀河也會悄悄變化喔！一起來觀察吧！</p></>}
        {kind === 'places' && <><p className={s.gp} style={{ marginTop: 22 }}>你可以隨時在這裡查看你收藏的地點。</p><p className={s.gp}>帶著毛孩出門玩時，按下「出發看看」，便可以在抵達目的地時，解鎖更多里程碑。</p><p className={s.gp}>旅程結束後，按下「新增記憶」，紀錄美好點滴</p></>}
        {kind === 'respite' && <><p className={s.gp} style={{ marginTop: 22 }}>在需要休息卻不知道該做什麼時，你可以在這裡查看你替自己準備好的旅程。</p><p className={s.gp}>旅程結束後，按下「記錄心情」，給自己的情緒多一份照顧吧！</p></>}
        <span className={s.tapHint}>點一下任何地方繼續</span>
      </div>
    )
  }
  return (
    <div className={`${s.guide} ${s[kind]}`}>
      <TopBar title={step === 4 && kind === 'respite' && sub === 'place' ? c.name : c.name} bg="transparent" />
      <div key={step} className={`${s.gin} ${out ? s.out : ''}`}>{body}</div>
      <BottomNav />
    </div>
  )
}

// ───────── 一般主頁 ─────────
const mapUrl = (it: Item) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(it.address.trim() || it.title)}`

function MemView({ kind, m, onClose, onEdit }: { kind: Kind; m: Mem; onClose: () => void; onEdit: () => void }) {
  return (
    <Overlay kind={kind} onClose={onClose}>
      <div className={s.win}>
        <div className={s.head}><small>{fmtShort(m.date)}</small><button className={s.pen} onClick={onEdit} aria-label="修改"><PencilIcon width={16} height={16} /></button></div>
        {m.text && <p className={s.p}>{m.text}</p>}
        {m.img && <img className={s.img} src={m.img} alt="" />}
      </div>
    </Overlay>
  )
}
function MemEdit({ kind, m, label, isNew, onSave, onDelete, onClose }: { kind: Kind; m: Mem; label: string; isNew: boolean; onSave: (m: Mem) => void; onDelete: () => void; onClose: () => void }) {
  const [d, setD] = useState(m)
  const [askDel, setAskDel] = useState(false)
  const dirty = d.date !== m.date || d.text !== m.text || d.img !== m.img
  const { requestLeave, dialog } = useLeaveGuard(dirty, onClose)
  return (
    <Overlay kind={kind} onClose={requestLeave}>
      <div className={s.win}>
        <label className={s.datepill}>{fmtFull(d.date)}<input type="date" value={d.date} onClick={(e) => { try { e.currentTarget.showPicker?.() } catch { /* 不支援時用原生行為 */ } }} onChange={(e) => e.target.value && setD({ ...d, date: e.target.value })} aria-label="日期" /></label>
        <label className={s.fl}>{label}</label><textarea className={s.in} rows={3} value={d.text} onChange={(e) => setD({ ...d, text: e.target.value })} />
        <label className={s.fl}>照片上傳</label><Upload value={d.img} onChange={(v) => setD({ ...d, img: v })} />
        <div className={s.wfoot}>
          {!isNew ? <button onClick={() => setAskDel(true)} aria-label="刪除"><TrashIcon width={22} height={22} /></button> : <span />}
          <button onClick={() => onSave(d)} aria-label="儲存"><SaveCheckIcon /></button>
        </div>
      </div>
      {dialog}
      {askDel && <DangerConfirm title={`要刪除這則${label}嗎？`} body="刪除後將無法復原。" yesLabel="刪除" onNo={() => setAskDel(false)} onYes={() => { setAskDel(false); onDelete() }} />}
    </Overlay>
  )
}
function Pop({ text, kind, photo, fly, onDone }: { text: string; kind: Kind; photo?: string; fly?: boolean; onDone: () => void }) {
  const [fade, setFade] = useState(false)
  const [up, setUp] = useState(false)
  useEffect(() => {
    const a = setTimeout(() => setFade(true), fly ? 1700 : 1500), b = setTimeout(onDone, fly ? 2100 : 1900), c = setTimeout(() => setUp(true), 1000)
    return () => { clearTimeout(a); clearTimeout(b); clearTimeout(c) }
  }, [onDone, fly])
  return <Overlay kind={kind}><div className={`${s.pop} ${fade ? s.fade : ''} ${s[kind]}`} style={{ textAlign: 'center' }}><h3 className={s.popT}>{text}</h3><ArtBlock kind={kind} photo={photo} fly={fly && up} /></div></Overlay>
}

export function SkyList() {
  const { kind: k } = useParams()
  const kind = (['memory', 'places', 'respite'].includes(k ?? '') ? k : 'memory') as Kind
  return <SkyListInner key={kind} kind={kind} />
}

function SkyListInner({ kind }: { kind: Kind }) {
  const nav = useNavigate()
  const loc = useLocation()
  const c = CFG[kind]
  const petId = useActivePetId()
  const [seen, markSeen] = useSeen(`sky:${kind}:guide`)
  const [guiding, setGuiding] = useState(!seen)
  const [items, setItems] = useStored<Item[]>(`sky:${petId}:${kind}`, [])
  const [menu, setMenu] = useState(false)
  const [view, setView] = useState<{ it: string; m: Mem } | null>(null)
  const [edit, setEdit] = useState<{ it: string; m: Mem; isNew: boolean } | null>(null)
  const [pop, setPop] = useState<string | null>(null)
  const [arrive, setArrive] = useState<string | null>(null)
  const [toast, setToast] = useState('')
  const st = loc.state as { newId?: string; fromGuide?: boolean; mind?: string } | null
  const [mindPid, setMindPid] = useState<string | null>(st?.mind ?? null)
  const [freshId, setFreshId] = useState<string | null>(null)
  const { w } = usePhoneSize()

  if (guiding) {
    return <Guide kind={kind} onDone={() => setGuiding(false)} onFinish={(it) => {
      const rest = c.seeds.filter((t) => t !== it.title).map((t, i) => blank(t, kind === 'respite' ? (i === 0 ? 'place' : 'thing') : undefined))
      setItems([it, ...rest]); setFreshId(it.id); markSeen()
    }} />
  }

  const patch = (id: string, f: (i: Item) => Item) => setItems((l) => l.map((i) => (i.id === id ? f(i) : i)))
  const saveMem = (itId: string, m: Mem, isNew: boolean) => {
    patch(itId, (i) => ({ ...i, mems: isNew ? [...i.mems, m] : i.mems.map((x) => (x.id === m.id ? m : x)) }))
    if (isNew && kind === 'respite') { const g = countMind('respite'); if (g) setMindPid(g) }
    setEdit(null); setView(null); setPop(isNew ? (kind === 'respite' ? '你成功新增了一則心情！' : '你成功新增了一則記憶！') : '已修改完成！')
  }
  const starItems = items.filter(hasContent)
  const stars = layoutStars(starItems.length, w)
  const freshKey = st?.newId ?? freshId
  const freshIdx = freshKey ? starItems.findIndex((i) => i.id === freshKey) : -1
  const label = kind === 'respite' ? '心情' : '記憶'
  const go = (it: Item) => { window.open(mapUrl(it), '_blank', 'noopener'); setArrive(it.id) }
  const arrivingItem = items.find((i) => i.id === arrive)

  return (
    <div className={`${s.page} ${s[kind]}`}>
      <TopBar title={c.name} bg="transparent" onBack={() => nav('/sky/menu')} />
      <button className={s.plus} aria-label={`新增${c.unit}`} onClick={() => (kind === 'respite' ? setMenu((m) => !m) : nav(`/sky/${kind}/edit/new`))}><PlusCircleIcon /></button>
      {menu && <>
        <div style={{ position: 'fixed', inset: 0, zIndex: 25 }} onClick={() => setMenu(false)} />
        <div className={s.drop}>{['做一件事', '去一個地方', '自訂'].map((o) => <button key={o} onClick={() => { setMenu(false); nav(`/sky/respite/edit/new?k=${o === '去一個地方' ? 'place' : 'thing'}&t=${o === '自訂' ? '' : encodeURIComponent(o)}`) }}>{o}</button>)}</div>
      </>}
      {kind === 'memory' && <div className={s.stars} style={{ height: SKY_H }}>{stars.map((q, i) => (
        <span key={starItems[i].id} className={i === freshIdx ? s.fresh : undefined} style={{ left: q.x, top: q.y }}><StarIcon color={q.c} size={q.size} rotate={q.r} glow={q.c} /></span>))}</div>}
      <div className={s.list} style={kind === 'memory' ? { paddingTop: SKY_H + 8 } : undefined}>
        {items.length === 0 && <p style={{ textAlign: 'center', color: '#777', fontSize: 13 }}>還沒有收藏，點右上角的＋新增吧。</p>}
        <SortableList items={items} onChange={setItems} gap={16} render={(it) => {
          const addr = kind === 'places' || it.sub === 'place'
          return (
            <section key={it.id} className={s.card}>
              <div className={s.head}>
                <h2>{it.title}{it.visited && <em>已抵達</em>}</h2>
                <button className={s.pen} onClick={() => nav(`/sky/${kind}/edit/${it.id}`)} aria-label="修改"><PencilIcon width={16} height={16} /></button>
              </div>
              {addr && <><span className={s.lab}>地址</span><p className={s.val}>{it.address || '在哪裡呢？'}</p></>}
              {kind === 'places' && <span className={s.lab}>特別的回憶</span>}
              {kind === 'respite' && <span className={s.lab}>給自己的提醒</span>}
              {kind === 'memory'
                ? <><p className={s.p}>{it.text || c.phText}</p>{it.img ? <img className={s.img} src={it.img} alt="" /> : <div className={s.phBlock}><StarsBlock /></div>}</>
                : <p className={s.val}>{it.text || c.phText}</p>}
              {kind !== 'memory' && it.mems.length > 0 && <Carousel mems={it.mems} onPick={(m) => setView({ it: it.id, m })} />}
              {kind === 'places' && <>
                <button className={s.go} onClick={() => go(it)}>出發看看</button><p className={s.hint}>導航至珍藏地點，解鎖更多里程碑。</p>
                <button className={s.sec} onClick={() => setEdit({ it: it.id, m: { id: uid(), date: today(), text: '', img: '' }, isNew: true })}>新增記憶</button><p className={s.hint}>旅程結束後，紀錄美好點滴</p></>}
              {kind === 'respite' && <>
                <button className={s.go} onClick={() => setEdit({ it: it.id, m: { id: uid(), date: today(), text: '', img: '' }, isNew: true })}>記錄心情</button><p className={s.hint}>花點時間，覺察每次旅程帶給你的感受</p></>}
            </section>
          )
        }} />
      </div>

      {view && <MemView kind={kind} m={view.m} onClose={() => setView(null)} onEdit={() => { setEdit({ it: view.it, m: view.m, isNew: false }); setView(null) }} />}
      {edit && <MemEdit kind={kind} m={edit.m} label={label} isNew={edit.isNew} onClose={() => setEdit(null)} onSave={(m) => saveMem(edit.it, m, edit.isNew)}
        onDelete={() => { patch(edit.it, (i) => ({ ...i, mems: i.mems.filter((x) => x.id !== edit.m.id) })); setEdit(null) }} />}
      {pop && <Pop text={pop} kind={kind} photo={undefined} onDone={() => setPop(null)} />}
      {arrivingItem && <ArriveBanner name={arrivingItem.title} onClick={() => { patch(arrivingItem.id, (i) => ({ ...i, visited: true })); setArrive(null); nav(`/sky/card/${arrivingItem.id}`, { state: { source: arrivingItem.title, kind: 'places' } }) }} />}
      {!arrivingItem && mindPid && !pop && <ArriveBanner lead="獲得一張心靈道具卡！" name="點按翻開看看" onClick={() => { const g = mindPid; setMindPid(null); nav(`/sky/card/${g}`, { replace: false, state: { source: kind === 'memory' ? '回憶' : '喘息', kind, random: true } }) }} />}
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
      <BottomNav />
    </div>
  )
}

function Carousel({ mems, onPick }: { mems: Mem[]; onPick: (m: Mem) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const by = (d: number) => ref.current?.scrollBy({ left: d * 172, behavior: 'smooth' })
  return (
    <div className={s.car}>
      <button onClick={() => by(-1)} aria-label="上一張"><ChevronDownIcon style={{ transform: 'rotate(90deg)' }} /></button>
      <div className={s.track} ref={ref}>{mems.map((m) => <button key={m.id} className={s.thumb} onClick={() => onPick(m)}><i style={m.img ? { backgroundImage: `url(${m.img})` } : undefined} />{fmtShort(m.date)}</button>)}</div>
      <button onClick={() => by(1)} aria-label="下一張"><ChevronDownIcon style={{ transform: 'rotate(-90deg)' }} /></button>
    </div>
  )
}

// ───────── 修改頁 ─────────
export function SkyEdit() {
  const { kind: k, id } = useParams()
  const kind = (['memory', 'places', 'respite'].includes(k ?? '') ? k : 'memory') as Kind
  const c = CFG[kind]
  const nav = useNavigate()
  const q = new URLSearchParams(useLocation().search)
  const petId = useActivePetId()
  const [items, setItems] = useStored<Item[]>(`sky:${petId}:${kind}`, [])
  const isNew = id === 'new'
  const [d, setD] = useState<Item>(() => {
    if (!isNew) return items.find((i) => i.id === id) ?? blank()
    const sub = kind === 'respite' ? (q.get('k') === 'place' ? 'place' : 'thing') : undefined
    return blank(kind === 'respite' ? (q.get('t') ?? '') : '', sub)
  })
  const [base] = useState(() => JSON.stringify(d))
  const [saved, setSaved] = useState(false)
  const [ask, setAsk] = useState(false)
  const [pop, setPop] = useState(false)
  const mindRef = useRef<string | null>(null)
  const set = (p: Partial<Item>) => setD((o) => ({ ...o, ...p }))
  const { requestLeave, dialog } = useLeaveGuard(!saved && JSON.stringify(d) !== base, () => nav(-1))
  const save = () => {
    const clean = { ...d, title: d.title.trim() || (kind === 'respite' ? (d.sub === 'place' ? '去一個地方' : '做一件事') : c.newTitle) }
    setItems((l) => (isNew ? [...l, clean] : l.map((i) => (i.id === clean.id ? clean : i))))
    if (isNew && (kind === 'memory' || kind === 'respite')) mindRef.current = countMind(kind)
    setD(clean); setSaved(true); setPop(true)
  }
  const addr = kind === 'places' || d.sub === 'place'
  return (
    <div className={`${s.page} ${s[kind]}`}>
      <TopBar title={c.name} bg="transparent" onBack={requestLeave} right={<button onClick={save} aria-label="儲存"><SaveCheckIcon /></button>} />
      <div className={s.ecard}>
        <TitlePill value={d.title} ph={c.newTitle} onChange={(v) => set({ title: v })} />
        {addr && <><label className={s.fl}>地址</label><input className={s.in} value={d.address} onChange={(e) => set({ address: e.target.value })} /></>}
        {kind === 'memory' && <><div style={{ height: 6 }} /><Upload value={d.img} onChange={(v) => set({ img: v })} h={200} /><label className={s.fl}>心裡的話</label><textarea className={s.in} rows={3} value={d.text} onChange={(e) => set({ text: e.target.value })} /></>}
        {kind === 'places' && <><label className={s.fl}>特別的回憶</label><textarea className={s.in} rows={3} value={d.text} onChange={(e) => set({ text: e.target.value })} /><label className={s.fl}>注意事項</label><textarea className={s.in} rows={2} value={d.caution} onChange={(e) => set({ caution: e.target.value })} /></>}
        {kind === 'respite' && <><label className={s.fl}>給自己的提醒</label><textarea className={s.in} rows={3} value={d.text} onChange={(e) => set({ text: e.target.value })} /></>}
      </div>
      {!isNew && <button className={s.trash} onClick={() => setAsk(true)} aria-label="刪除"><TrashIcon width={22} height={22} /></button>}
      {ask && <DangerConfirm title={`要刪除「${d.title}」嗎？`} body={`刪除後，這個${c.unit}的內容將無法復原。`} yesLabel="刪除" onNo={() => setAsk(false)} onYes={() => { setItems((l) => l.filter((i) => i.id !== d.id)); nav(-1) }} />}
      {dialog}
      {pop && <Pop text={isNew ? c.popup : '已修改完成！'} kind={kind} photo={kind === 'memory' ? d.img || undefined : undefined} fly={kind === 'memory' && hasContent(d)} onDone={() => nav(`/sky/${kind}`, { replace: true, state: { newId: d.id, mind: mindRef.current ?? undefined } })} />}
      <BottomNav />
    </div>
  )
}
export function SkyCard() {
  const { pid } = useParams()
  const nav = useNavigate()
  const st = useLocation().state as { source?: string; kind?: string; random?: boolean } | null
  return <CardPage cat="mind" pid={pid ?? ''} source={st?.source ?? '心靈天空'} badge="心靈道具卡" homeLabel="回心靈天空" random={st?.random} onHome={() => nav(`/sky/${st?.kind ?? 'places'}`, { replace: true })} />
}
void park1; void park2
