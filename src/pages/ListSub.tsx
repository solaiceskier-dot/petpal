import { useEffect, useState } from 'react'
import type { ListConfig, Item, Mood } from '../subs'
import { useStored, uid } from '../data/storage'
import { useSeen } from '../state/progress'
import EditableText from '../components/EditableText'
import SortableList from '../components/SortableList'
import Modal from '../components/Modal'
import Photo from '../components/Photo'
import Dropdown from '../components/Dropdown'
import RecordModal from '../components/RecordModal'
import { ChevronDownIcon, HelpIcon, PencilIcon, PlusIcon, SearchIcon } from '../components/Icons'
import u from '../components/ui.module.css'
import s from './ListSub.module.css'

const CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
const MOOD_FIELDS = [
  { key: 'date', label: '日期', type: 'date' as const },
  { key: 'text', label: '心情', type: 'area' as const, placeholder: '今天的心情…' },
  { key: 'photo', label: '照片', type: 'photo' as const },
]
const mdate = (d: string) => (d ? d.slice(5).replace('-', '/') : '')

function Intro({ title, text, button, onGo }: { title: string; text: string; button: string; onGo: () => void }) {
  return (
    <div className={s.page}>
      <h2 className={s.title}>{title}</h2>
      <p className={s.introText}>{text}</p>
      <button className={u.btn} onClick={onGo}>{button}</button>
    </div>
  )
}

function Tip({ text, onClose }: { text: string; onClose: () => void }) {
  return <Modal onClose={onClose}><p style={{ margin: 0 }}>{text}</p></Modal>
}

export default function ListSub({ cfg, editId, setEditId }: { cfg: ListConfig; editId: string | null; setEditId: (id: string | null) => void }) {
  const [items, setItems, updateItems] = useStored<Item[]>(`list:${cfg.id}`, [])
  const [title, setTitle] = useStored<string>(`title:${cfg.id}`, cfg.defaultTitle)
  const [introSeen, markIntro] = useSeen(`intro:${cfg.id}`)
  const [editTipSeen, markEditTip] = useSeen(`tip:${cfg.id}:edit`)
  const [goTipSeen, markGoTip] = useSeen(`tip:${cfg.id}:go`)
  const [genTipSeen, markGenTip] = useSeen(`tip:${cfg.id}:general`)
  const [help, setHelp] = useState(false)
  const [goTip, setGoTip] = useState(false)
  const [q, setQ] = useState('')
  const [added, setAdded] = useState<Record<string, string>>({})
  const [menu, setMenu] = useState<string | null>(null)
  const [moodEdit, setMoodEdit] = useState<{ itemId: string; mood: Mood | null } | null>(null)
  const [moodView, setMoodView] = useState<{ itemId: string; moodId: string } | null>(null)
  const [genTip, setGenTip] = useState(false)
  const [editTip, setEditTip] = useState(false)

  const patch = (id: string, p: Partial<Item>) => updateItems((l) => l.map((i) => (i.id === id ? { ...i, ...p } : i)))
  const kindName = (kind: string, n: number) => `${kind}${CN[n] ?? n + 1}`

  const add = (init: Partial<Item> = {}): string => {
    const id = uid()
    const kind = cfg.kindOptions?.[0]
    const base: Item = { id, name: kind ? kindName(kind, items.filter((i) => i.kind === kind).length) : '', ...(kind ? { kind } : {}), ...init }
    updateItems((l) => [...l, base])
    return id
  }
  const startFromIntro = () => { markIntro(); const id = cfg.search ? null : add(); if (id) setEditId(id) }

  // 一次性提示：第一次進修改頁 / 第一次進一般頁
  useEffect(() => { if (editId && introSeen && cfg.editTip && !editTipSeen) setEditTip(true) }, [editId]) // eslint-disable-line
  useEffect(() => { if (!editId && introSeen && cfg.generalTip && !genTipSeen) setGenTip(true) }, [introSeen]) // eslint-disable-line

  if (!introSeen) return <Intro title={title} text={cfg.intro} button={cfg.introButton} onGo={startFromIntro} />

  const fieldsFor = (it: Item) => (cfg.kindFields && it.kind ? cfg.fields.filter((f) => cfg.kindFields![it.kind!].includes(f.key)) : cfg.fields)

  // ───────── 修改頁 ─────────
  if (editId) {
    const it = items.find((i) => i.id === editId)
    if (!it) return null
    const opts = cfg.nameOptions ?? cfg.kindOptions
    return (
      <div className={s.page} style={{ paddingTop: 0 }}>
        <div className={u.card} style={{ padding: '16px 16px 20px' }}>
          <div className={s.nameRow}>
            <input className={s.nameInput} value={it.name} placeholder={cfg.namePlaceholder}
              onChange={(e) => patch(it.id, { name: e.target.value })} />
            {it.badge && <span className={s.badge}>{cfg.search?.badge}</span>}
            {opts && (
              <span style={{ position: 'relative' }}>
                <button className={u.iconBtn} onClick={() => setMenu('name')}><ChevronDownIcon /></button>
                {menu === 'name' && <Dropdown options={opts} value={cfg.kindOptions ? it.kind : it.name} onClose={() => setMenu(null)} left={-170}
                  onPick={(o) => {
                    if (cfg.kindOptions) {
                      const auto = new RegExp(`^(${cfg.kindOptions.join('|')})[${CN.join('')}]+$`).test(it.name) || !it.name
                      patch(it.id, { kind: o, ...(auto ? { name: kindName(o, items.filter((x) => x.kind === o && x.id !== it.id).length) } : {}) })
                    } else patch(it.id, { name: o === '自訂' ? '' : o })
                  }} />}
              </span>
            )}
          </div>
          {fieldsFor(it).map((f) => (
            <div key={f.key} style={{ marginTop: 12 }}>
              <div className={u.name} style={{ marginBottom: 4 }}>{f.label}</div>
              {f.type === 'photo' ? <Photo value={it[f.key]} onChange={(v) => patch(it.id, { [f.key]: v })} />
                : f.type === 'area' ? <textarea className={u.input} rows={f.rows ?? 3} value={it[f.key] ?? ''} placeholder={f.placeholder} onChange={(e) => patch(it.id, { [f.key]: e.target.value })} />
                : <input className={u.input} value={it[f.key] ?? ''} placeholder={f.placeholder} onChange={(e) => patch(it.id, { [f.key]: e.target.value })} />}
            </div>
          ))}
        </div>
        {editTip && cfg.editTip && <Tip text={cfg.editTip} onClose={() => { setEditTip(false); markEditTip() }} />}
      </div>
    )
  }

  // ───────── 一般頁 / 查詢 ─────────
  const results = cfg.search && q.trim() ? cfg.search.fake(q.trim()) : null
  const onGo = () => { if (cfg.go && !goTipSeen) setGoTip(true) /* 導航頁下一版接上 */ }

  const renderCard = (it: Item) => {
    const mv = moodView && moodView.itemId === it.id ? it.moods?.find((m) => m.id === moodView.moodId) : null
    return (
      <div className={u.card} style={{ padding: '16px 16px 18px' }}>
        <div className={s.nameRow}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className={s.cardName}>{it.name || cfg.namePlaceholder}</div>
            {it.badge && <div className={s.badge}>{cfg.search?.badge}</div>}
          </div>
          <button className={u.iconBtn} onClick={() => setEditId(it.id)} aria-label="編輯"><PencilIcon width={16} height={16} /></button>
        </div>
        {fieldsFor(it).filter((f) => it[f.key]).map((f) => (
          <div key={f.key}>
            {f.type === 'photo'
              ? <img src={it[f.key]} alt="" className={s.cardPhoto} />
              : <><div className={u.label}>{f.label}</div><div className={u.value}>{it[f.key]}</div></>}
          </div>
        ))}
        {cfg.moods && (
          <>
            <div className={s.moods}>
              {(it.moods ?? []).map((m) => (
                <button key={m.id} className={s.mood} onClick={() => setMoodView({ itemId: it.id, moodId: m.id })}>
                  {m.photo ? <img src={m.photo} alt="" /> : <span>{m.text.slice(0, 4) || '心情'}</span>}
                  <em>{mdate(m.date)}</em>
                </button>
              ))}
            </div>
            <button className={`${u.btn} ${u.ghost}`} style={{ height: 32, fontSize: 12, marginTop: 12 }} onClick={() => setMoodEdit({ itemId: it.id, mood: null })}>新增心情</button>
          </>
        )}
        {cfg.go && (!cfg.kindFields || it.kind === '地點') && <button className={u.btn} style={{ marginTop: 16 }} onClick={onGo}>{cfg.go.label}</button>}
        {mv && (
          <Modal onClose={() => setMoodView(null)} width={310}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <b>{mdate(mv.date)}</b>
              <button className={u.iconBtn} onClick={() => { setMoodView(null); setMoodEdit({ itemId: it.id, mood: mv }) }}><PencilIcon width={16} height={16} /></button>
            </div>
            <p style={{ margin: '6px 0 10px', whiteSpace: 'pre-wrap' }}>{mv.text}</p>
            {mv.photo && <img src={mv.photo} alt="" className={s.cardPhoto} style={{ marginTop: 0 }} />}
          </Modal>
        )}
      </div>
    )
  }

  return (
    <div className={s.page}>
      <div className={s.titleRow}>
        <h2 className={s.title}><EditableText value={title} onSave={setTitle} /></h2>
        <button className={s.help} onClick={() => setHelp(true)} aria-label="說明"><HelpIcon /></button>
        <span style={{ flex: 1 }} />
        <button className={s.plus} onClick={() => setEditId(add())} aria-label="新增"><PlusIcon width={18} height={18} /></button>
      </div>

      {cfg.search && (
        <label className={s.search}>
          <SearchIcon width={14} height={14} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={cfg.search.placeholder} />
        </label>
      )}

      {results ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {results.map((r, i) => {
            const key = `${q.trim()}|${i}`
            const addedId = added[key]
            return (
              <div className={u.card} key={key} style={{ padding: '16px 16px 18px' }}>
                <div className={s.cardName}>{r.name}</div>
                {cfg.search!.badge && <div className={s.badge}>{cfg.search!.badge}</div>}
                {cfg.fields.filter((f) => r[f.key]).map((f) => (
                  <div key={f.key}><div className={u.label}>{f.label}</div><div className={u.value}>{r[f.key]}</div></div>
                ))}
                <button className={u.btn} style={{ marginTop: 16 }} onClick={() => {
                  if (addedId) setEditId(addedId)
                  else setAdded((a) => ({ ...a, [key]: add({ ...r, badge: !!cfg.search!.badge }) }))
                }}>{addedId ? '前往編輯' : '加入清單'}</button>
              </div>
            )
          })}
        </div>
      ) : items.length === 0 ? (
        <p className={s.empty}>還沒有資料，按右上角「＋」新增{cfg.search ? '，或用上面的搜尋加入。' : '。'}</p>
      ) : (
        <SortableList items={items} onChange={setItems} render={renderCard} />
      )}

      {help && <Modal onClose={() => setHelp(false)}><p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{cfg.help}</p></Modal>}
      {goTip && cfg.go && <Tip text={cfg.go.tip} onClose={() => { setGoTip(false); markGoTip() }} />}
      {genTip && cfg.generalTip && <Tip text={cfg.generalTip} onClose={() => { setGenTip(false); markGenTip() }} />}
      {moodEdit && (
        <RecordModal fields={MOOD_FIELDS} onClose={() => setMoodEdit(null)}
          initial={moodEdit.mood ? { date: moodEdit.mood.date, text: moodEdit.mood.text, photo: moodEdit.mood.photo } : { date: new Date().toISOString().slice(0, 10), text: '', photo: '' }}
          onDelete={moodEdit.mood ? () => { const mid = moodEdit.mood!.id; patch(moodEdit.itemId, { moods: (items.find((i) => i.id === moodEdit.itemId)?.moods ?? []).filter((m) => m.id !== mid) }); setMoodEdit(null) } : undefined}
          onSave={(v) => {
            const cur = items.find((i) => i.id === moodEdit.itemId)?.moods ?? []
            const next = moodEdit.mood ? cur.map((m) => (m.id === moodEdit.mood!.id ? { ...m, ...v } as Mood : m)) : [...cur, { id: uid(), date: v.date, text: v.text, photo: v.photo }]
            patch(moodEdit.itemId, { moods: next }); setMoodEdit(null)
          }} />
      )}
    </div>
  )
}
