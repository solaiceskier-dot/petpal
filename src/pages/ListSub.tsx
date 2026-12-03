import { useContext, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { Item, ListConfig, Mood, Pair } from '../subs'
import type { ThemeId } from '../data/game'
import { useStored, uid } from '../data/storage'
import { useSeen } from '../state/progress'
import { HeaderCtx } from '../state/header'
import EditableText from '../components/EditableText'
import SortableList from '../components/SortableList'
import Modal from '../components/Modal'
import Photo from '../components/Photo'
import MultiPhoto from '../components/MultiPhoto'
import PairList from '../components/PairList'
import Dropdown from '../components/Dropdown'
import Confirm from '../components/Confirm'
import RecordModal from '../components/RecordModal'
import RecordView from '../components/RecordView'
import Notice from '../components/Notice'
import Loading from '../components/Loading'
import { ChevronDownIcon, HelpIcon, PencilIcon, SearchIcon, TrashIcon } from '../components/Icons'
import u from '../components/ui.module.css'
import s from './ListSub.module.css'

const CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
const MOOD_FIELDS = [
  { key: 'date', label: '日期', type: 'date' as const },
  { key: 'text', label: '心情', type: 'area' as const },
  { key: 'photo', label: '照片上傳', type: 'photo' as const },
]
const mdate = (d: string) => (d ? d.slice(5).replace('-', '/') : '')
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

interface Draft { data: Item; isNew: boolean; base: string }

function Tip({ text, onClose }: { text: string; onClose: () => void }) {
  return <Modal onClose={onClose}><p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{text}</p></Modal>
}

const THEME_OF: Record<string, ThemeId> = { '1': 'forest', '2': 'valley', '3': 'garden', '4': 'harbor', '5': 'hollow' }

export default function ListSub({ cfg }: { cfg: ListConfig }) {
  const hdr = useContext(HeaderCtx)
  const navigate = useNavigate()
  const loc = useLocation()
  const pendingGo = useRef<Item | null>(null)
  const theme = THEME_OF[cfg.id[0]]
  const [items, setItems] = useStored<Item[]>(`list:${cfg.id}`, [])
  const [title, setTitle] = useStored<string>(`title:${cfg.id}`, cfg.title)
  const [introSeen, markIntro] = useSeen(`intro:${cfg.id}`)
  const [editTipSeen, markEditTip] = useSeen(`tip:${cfg.id}:edit`)
  const [goTipSeen, markGoTip] = useSeen(`tip:${cfg.id}:go`)
  const [genTipSeen, markGenTip] = useSeen(`tip:${cfg.id}:general`)

  const [draft, setDraft] = useState<Draft | null>(null)
  const [help, setHelp] = useState(false)
  const [goTip, setGoTip] = useState(false)
  const [genTip, setGenTip] = useState(false)
  const [editTip, setEditTip] = useState(false)
  const [q, setQ] = useState('')
  const [ready, setReady] = useState('')        // 已「載入完成」的查詢字串（模擬約 0.7 秒的查詢）
  const [savedNotice, setSavedNotice] = useState(false)
  const [added, setAdded] = useState<Record<string, string>>({})
  const [menu, setMenu] = useState(false)
  const [askLeave, setAskLeave] = useState(false)
  const [askDelete, setAskDelete] = useState(false)
  const [moodEdit, setMoodEdit] = useState<{ itemId: string; mood: Mood | null } | null>(null)
  const [moodView, setMoodView] = useState<{ itemId: string; moodId: string } | null>(null)

  const editing = !!draft
  const viewItem = moodView ? items.find((i) => i.id === moodView.itemId) : undefined
  const mv = viewItem?.moods?.find((m) => m.id === moodView!.moodId)
  const kindName = (kind: string, n: number) => `${kind}${CN[n] ?? n + 1}`
  const makeItem = (init: Partial<Item> = {}): Item => {
    const kind = cfg.kindOptions?.[0]
    const n = items.filter((i) => (kind ? i.kind === kind : true)).length
    const name = cfg.nameOptions ? cfg.defaultName : kindName(kind ?? cfg.defaultName, n)
    return { id: uid(), name, ...(kind ? { kind } : {}), ...init }
  }
  const startNew = () => { setQ(''); const data = makeItem(); setDraft({ data, isNew: true, base: JSON.stringify(data) }) }
  const startEdit = (it: Item) => { setQ(''); setDraft({ data: it, isNew: false, base: JSON.stringify(it) }) }
  const patch = (p: Partial<Item>) => setDraft((d) => (d ? { ...d, data: { ...d.data, ...p } } : d))
  const dirty = !!draft && JSON.stringify(draft.data) !== draft.base

  const save = () => {
    if (!draft) return
    const fallback = cfg.nameOptions ? cfg.defaultName : kindName(draft.data.kind ?? cfg.defaultName, 0)
    const clean = { ...draft.data, name: draft.data.name.trim() || fallback }
    setItems((l) => (draft.isNew ? [...l, clean] : l.map((i) => (i.id === clean.id ? clean : i))))
    setDraft(null); setSavedNotice(true)
  }
  const back = () => { if (dirty) setAskLeave(true); else setDraft(null) }

  // 頁首右上角：一般頁 ⊕、修改頁 ✓
  hdr.actions.current = { onBack: editing ? back : undefined, onAdd: startNew, onSave: save }
  useEffect(() => { hdr.setMode(editing ? 'save' : introSeen ? 'add' : 'none') }, [editing, introSeen]) // eslint-disable-line
  useEffect(() => () => hdr.setMode('none'), []) // eslint-disable-line

  // 一次性提示：第一次進修改頁／第一次進一般頁
  useEffect(() => { if (editing && cfg.editTip && !editTipSeen) setEditTip(true) }, [editing]) // eslint-disable-line
  useEffect(() => { if (!editing && introSeen && items.length > 0 && cfg.generalTip && !genTipSeen) setGenTip(true) }, [editing, introSeen, items.length]) // eslint-disable-line
  const listTop = useRef<HTMLDivElement>(null)

  useEffect(() => { if (!q.trim()) { setReady(''); return } const t = setTimeout(() => setReady(q.trim()), 700); return () => clearTimeout(t) }, [q])
  // 導航任務完成後回到這裡：直接開啟當初出發的那張卡片的修改頁
  const returnEditId = (loc.state as { editId?: string } | null)?.editId
  const consumedReturn = useRef(false)
  useEffect(() => {
    if (!returnEditId || consumedReturn.current) return
    consumedReturn.current = true
    const it = items.find((i) => i.id === returnEditId)
    if (it) { setQ(''); setDraft({ data: it, isNew: false, base: JSON.stringify(it) }) }
    navigate(loc.pathname, { replace: true, state: null })
  }, []) // eslint-disable-line

  const startFromIntro = () => { markIntro(); if (!cfg.search) startNew() }

  // ───────── 引言 ─────────
  if (!introSeen) {
    return (
      <div className={s.page}>
        <h2 className={s.title}>{title}</h2>
        <p className={s.introText}>{cfg.intro}</p>
        <button className={u.btn} onClick={startFromIntro}>{cfg.introButton}</button>
        {cfg.introFootnote && <p className={s.footnote}>{cfg.introFootnote}</p>}
      </div>
    )
  }

  const visibleFields = (it: Item) => (cfg.kindFields && it.kind ? cfg.fields.filter((f) => cfg.kindFields![it.kind!].includes(f.key)) : cfg.fields)
  const Link = () => cfg.link ? <a className={s.link} href={cfg.link.href} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>{cfg.link.text}↗</a> : null

  // ───────── 修改頁 ─────────
  if (draft) {
    const it = draft.data
    const opts = cfg.nameOptions ?? cfg.kindOptions
    return (
      <div className={s.page} style={{ paddingTop: 16 }}>
        <div className={u.card} style={{ padding: '16px 16px 22px' }}>
          <div className={s.nameRow} style={{ position: 'relative' }}>
            <input className={s.nameInput} style={{ flex: opts ? '0 1 auto' : 1, width: opts ? `${Math.max(it.name.length, 4) * 12 + 8}px` : undefined }} value={it.name}
              placeholder={cfg.nameOptions ? '自訂標題' : cfg.defaultName} onChange={(e) => patch({ name: e.target.value })} />
            {opts && (
              <>
                <button className={u.iconBtn} style={{ width: 20 }} onClick={() => setMenu(true)} aria-label="選單"><ChevronDownIcon width={16} height={16} /></button>
                {menu && <Dropdown options={opts} value={cfg.kindOptions ? it.kind : undefined} onClose={() => setMenu(false)} left={0} top={28}
                  onPick={(o) => {
                    if (cfg.kindOptions) {
                      const auto = new RegExp(`^(${cfg.kindOptions.join('|')})[${CN.join('')}]*$`).test(it.name) || !it.name
                      const n = items.filter((x) => x.kind === o && x.id !== it.id).length
                      patch({ kind: o, ...(auto ? { name: kindName(o, n) } : {}) })
                    } else patch({ name: o === '自訂' ? '' : o })
                  }} />}
              </>
            )}
            {!opts && <Link />}
          </div>
          {visibleFields(it).map((f) => f.type === 'pairs' ? (
            <PairList key={f.key} label={f.label} hints={f.hints!} value={it[f.key] as Pair[]} onChange={(v) => patch({ [f.key]: v })} />
          ) : (
            <div key={f.key}>
              <div className={u.fieldLabel}>{f.label}</div>
              {f.type === 'photo' ? <Photo value={it[f.key]} onChange={(v) => patch({ [f.key]: v })} />
                : f.type === 'photos' ? <MultiPhoto value={it[f.key]} onChange={(v) => patch({ [f.key]: v })} />
                : f.type === 'area' ? <textarea className={u.input} rows={3} style={{ minHeight: 69 }} value={it[f.key] ?? ''} onChange={(e) => patch({ [f.key]: e.target.value })} />
                : <input className={u.input} value={it[f.key] ?? ''} onChange={(e) => patch({ [f.key]: e.target.value })} />}
            </div>
          ))}
        </div>
        <button className={s.trash} onClick={() => setAskDelete(true)} aria-label="刪除"><TrashIcon width={28} height={28} /></button>

        {editTip && cfg.editTip && <Tip text={cfg.editTip} onClose={() => { setEditTip(false); markEditTip() }} />}
        {askLeave && <Confirm text="尚未儲存，確定離開？" yesLabel="離開" noLabel="繼續編輯" onNo={() => setAskLeave(false)} onYes={() => { setAskLeave(false); setDraft(null) }} />}
        {askDelete && <Confirm text={draft.isNew ? '確定放棄這張卡片？' : '確定刪除？'} yesLabel={draft.isNew ? '放棄' : '刪除'}
          onNo={() => setAskDelete(false)}
          onYes={() => { setAskDelete(false); if (!draft.isNew) setItems((l) => l.filter((i) => i.id !== it.id)); setDraft(null) }} />}
      </div>
    )
  }

  // ───────── 一般頁（含查詢） ─────────
  const searching = !!cfg.search && !!q.trim() && ready !== q.trim()
  const results = cfg.search && ready && !searching ? cfg.search.fake(ready) : null
  const goTo = (it: Item) => {
    const f = cfg.fields.find((x) => x.type === 'area' && it[x.key])
    navigate('/navigate', { state: { name: it.name, address: it.address, theme, label: f?.label, summary: f ? it[f.key] : undefined, keyword: it.keyword, returnTo: { path: loc.pathname, state: { editId: it.id }, label: it.name || title } } })
  }
  const goButton = (it: Item, hint = cfg.go?.hint) => cfg.go && (
    <>
      <button className={u.btn} style={{ marginTop: 16 }}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse' && !goTipSeen) { pendingGo.current = null; setGoTip(true) } }}
        onClick={() => { if (!goTipSeen) { pendingGo.current = it; setGoTip(true) } else goTo(it) }}>{cfg.go.label}</button>
      <p className={u.hint}>{hint}</p>
    </>
  )

  const renderField = (it: Item, f: ListConfig['fields'][number]) => {
    const label = f.cardLabel === undefined ? f.label : f.cardLabel
    const val = it[f.key]
    if (f.type === 'photo') return val ? <div key={f.key}>{label && <div className={u.label}>{label}</div>}<img src={val} alt="" className={s.cardPhoto} /></div> : null
    if (f.type === 'photos') return (val as string[] | undefined)?.length ? <div key={f.key}>{(val as string[]).map((src, i) => <img key={i} src={src} alt="" className={s.cardPhoto} />)}</div> : null
    if (f.type === 'pairs') return (
      <div key={f.key}>
        <div className={u.label}>{f.label}</div>
        {((val as Pair[] | undefined) ?? []).filter((p) => p.a || p.b).map((p, i) => (
          <div key={i} className={s.pairRow}><span>{p.a}</span><span>{p.b}</span></div>
        ))}
      </div>
    )
    if (label === false && !val) return null
    return <div key={f.key}>{label !== false && <div className={u.label}>{label}</div>}<div className={u.value} style={label === false ? { marginTop: 14 } : undefined}>{val}</div></div>
  }

  const renderCard = (it: Item) => {
    return (
      <div className={u.card} style={{ padding: '16px 16px 18px' }}>
        <div className={s.nameRow}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className={s.cardName}>{it.name}</div>
            <Link />
          </div>
          <button className={u.iconBtn} onClick={() => startEdit(it)} aria-label="編輯"><PencilIcon width={18} height={18} /></button>
        </div>
        {visibleFields(it).map((f) => renderField(it, f))}
        {cfg.moods && (
          <>
            {(it.moods ?? []).length > 0 && (
              <div className={s.moods}>
                {it.moods!.map((m) => (
                  <button key={m.id} className={s.mood} onClick={() => setMoodView({ itemId: it.id, moodId: m.id })}>
                    <span className={s.moodImg}>{m.photo ? <img src={m.photo} alt="" /> : <em>{m.text.slice(0, 6) || '心情'}</em>}</span>
                    <small>{mdate(m.date)}</small>
                  </button>
                ))}
              </div>
            )}
            <button className={u.btn} style={{ marginTop: 16 }} onClick={() => setMoodEdit({ itemId: it.id, mood: null })}>新增心情</button>
          </>
        )}
        {goButton(it)}
      </div>
    )
  }

  return (
    <div className={s.page} ref={listTop}>
      <div className={s.titleRow}>
        <h2 className={s.title}><EditableText value={title} onSave={setTitle} /></h2>
        <button className={s.help} onClick={() => setHelp(true)} aria-label="說明"><HelpIcon width={20} height={20} /></button>
      </div>

      {cfg.search && (
        <label className={s.search}>
          <SearchIcon width={20} height={20} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="查詢" />
        </label>
      )}

      {searching ? (
        <div style={{ padding: '36px 0' }}><Loading label="搜尋中•••" /></div>
      ) : results ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {results.map((r, i) => {
            const key = `${ready}|${i}`
            const addedId = added[key]
            return (
              <div className={u.card} key={key} style={{ padding: '16px 16px 18px' }}>
                <div className={s.cardName}>{r.name}</div>
                <Link />
                {cfg.fields.filter((f) => cfg.search!.previewKeys.includes(f.key)).map((f) => renderField(r as Item, f))}
                {addedId ? (
                  <button className={`${u.btn} ${u.ghost}`} style={{ marginTop: 16 }} onClick={() => { const it = items.find((x) => x.id === addedId); if (it) startEdit(it) }}>前往編輯</button>
                ) : (
                  <>
                    <button className={u.btn} style={{ marginTop: 16 }} onClick={() => {
                      const it = makeItem({ ...r, keyword: ready })
                      setItems((l) => [...l, it]); setAdded((a) => ({ ...a, [key]: it.id }))
                    }}>加入清單</button>
                    <p className={u.hint}>加入清單，填寫更多資訊</p>
                  </>
                )}
              </div>
            )
          })}
        </div>
      ) : items.length === 0 ? (
        <p className={s.empty}>還沒有資料，按右上角「⊕」新增{cfg.search ? '，或用上面的查詢加入。' : '。'}</p>
      ) : (
        <SortableList items={items} onChange={setItems} render={renderCard} />
      )}

      {savedNotice && <Notice text="資料已儲存!" onDone={() => setSavedNotice(false)} />}
      {help && <Modal onClose={() => setHelp(false)}><p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{cfg.help}</p>{cfg.introFootnote && <p className={s.footnote} style={{ marginTop: 22 }}>{cfg.introFootnote}</p>}</Modal>}
      {goTip && cfg.go?.tip && <Tip text={cfg.go.tip} onClose={() => { setGoTip(false); markGoTip(); const it = pendingGo.current; pendingGo.current = null; if (it) goTo(it) }} />}
      {genTip && cfg.generalTip && <Tip text={cfg.generalTip} onClose={() => { setGenTip(false); markGenTip() }} />}
      {mv && viewItem && (
        <RecordView date={mv.date} text={mv.text} photo={mv.photo} onClose={() => setMoodView(null)}
          onEdit={() => { setMoodView(null); setMoodEdit({ itemId: viewItem.id, mood: mv }) }}
          onDelete={() => { setItems((l) => l.map((i) => (i.id === viewItem.id ? { ...i, moods: (i.moods ?? []).filter((m) => m.id !== mv.id) } : i))); setMoodView(null) }} />
      )}
      {moodEdit && (
        <RecordModal fields={MOOD_FIELDS} onClose={() => setMoodEdit(null)}
          initial={moodEdit.mood ? { date: moodEdit.mood.date, text: moodEdit.mood.text, photo: moodEdit.mood.photo } : { date: todayStr(), text: '', photo: '' }}
          onSave={(v) => {
            setItems((l) => l.map((i) => {
              if (i.id !== moodEdit.itemId) return i
              const cur = i.moods ?? []
              const next = moodEdit.mood ? cur.map((m) => (m.id === moodEdit.mood!.id ? { ...m, ...v } as Mood : m)) : [...cur, { id: uid(), date: v.date, text: v.text, photo: v.photo }]
              return { ...i, moods: next }
            }))
            setMoodEdit(null)
          }} />
      )}
    </div>
  )
}
