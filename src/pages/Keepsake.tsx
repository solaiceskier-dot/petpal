import { useState } from 'react'
import { useStored, uid } from '../data/storage'
import { useSeen } from '../state/progress'
import Modal from '../components/Modal'
import RecordModal from '../components/RecordModal'
import EditableText from '../components/EditableText'
import { HelpIcon, PencilIcon } from '../components/Icons'
import u from '../components/ui.module.css'
import s from './ListSub.module.css'

const MATERIALS = ['毛孩照片', '卡紙', '色紙、美術用紙、貼紙', '彩色筆、色鉛筆', '打洞機', '活頁圈']
const STEPS = [
  '將卡紙和美術用紙裁成喜歡的大小，作為小書的封面、封底和內頁。',
  '挑選喜歡的照片，貼在內頁上。可以按照主題、時間等分類，也可以按照你喜歡的方式編排。',
  '用色紙、貼紙和彩色筆裝飾，再寫下照片背後的小故事或當時的心情。',
  '將封面、內頁和封底對齊，在同一側打孔，方便後續裝訂。',
  '將活頁圈穿過孔洞並扣好，一本專屬毛孩的回憶小書就完成啦！',
]
const FIELDS = [
  { key: 'title', label: '標題', type: 'line' as const, placeholder: '例如：小書完成了' },
  { key: 'text', label: '心得', type: 'area' as const, placeholder: '做的時候想到什麼？' },
  { key: 'photo', label: '照片', type: 'photo' as const },
]
interface Rec { id: string; title: string; text: string; photo: string }

export default function Keepsake() {
  const [introSeen, markIntro] = useSeen('intro:3-3')
  const [title, setTitle] = useStored('title:3-3', '紀念小物')
  const [recs, setRecs] = useStored<Rec[]>('keepsake:records', [])
  const [edit, setEdit] = useState<{ rec: Rec | null } | null>(null)
  const [help, setHelp] = useState(false)

  if (!introSeen) {
    return (
      <div className={s.page}>
        <h2 className={s.title}>{title}</h2>
        <p className={s.introText}>{'有些思念，適合用雙手慢慢做出來。\n\n跟著步驟，用毛孩的照片和喜歡的素材，做一本專屬於牠的回憶小書，把陪伴的時光好好留下來。'}</p>
        <button className={u.btn} onClick={markIntro}>動手做做</button>
      </div>
    )
  }
  return (
    <div className={s.page}>
      <div className={s.titleRow}>
        <h2 className={s.title}><EditableText value={title} onSave={setTitle} /></h2>
        <button className={s.help} onClick={() => setHelp(true)} aria-label="說明"><HelpIcon /></button>
      </div>
      <div className={u.card} style={{ padding: '16px 16px 18px' }}>
        <div className={s.cardName}>毛孩回憶小書</div>
        <div className={u.label}>材料</div>
        <div className={u.value}>{MATERIALS.join('\n')}</div>
        <div className={u.label}>特別的回憶</div>
        <ol style={{ margin: 0, paddingLeft: 18 }}>{STEPS.map((t) => <li key={t} className={u.value}>{t}</li>)}</ol>
        <button className={u.btn} style={{ marginTop: 16 }} onClick={() => setEdit({ rec: null })}>拍張照片</button>
      </div>
      {recs.map((r) => (
        <div key={r.id} className={u.card} style={{ marginTop: 16 }}>
          <div className={s.nameRow}>
            <div className={s.cardName} style={{ flex: 1 }}>{r.title || '紀錄'}</div>
            <button className={u.iconBtn} onClick={() => setEdit({ rec: r })} aria-label="編輯"><PencilIcon width={16} height={16} /></button>
          </div>
          {r.text && <div className={u.value}>{r.text}</div>}
          {r.photo && <img className={s.cardPhoto} src={r.photo} alt="" />}
        </div>
      ))}
      {help && <Modal onClose={() => setHelp(false)}><p style={{ margin: 0 }}>跟著材料與步驟做出回憶小書；做完或做到一半，都可以按「拍張照片」留下紀錄，之後可再按鉛筆修改。</p></Modal>}
      {edit && (
        <RecordModal fields={FIELDS} onClose={() => setEdit(null)}
          initial={edit.rec ? { title: edit.rec.title, text: edit.rec.text, photo: edit.rec.photo } : { title: '', text: '', photo: '' }}
          onDelete={edit.rec ? () => { setRecs((l) => l.filter((r) => r.id !== edit.rec!.id)); setEdit(null) } : undefined}
          onSave={(v) => { setRecs((l) => edit.rec ? l.map((r) => (r.id === edit.rec!.id ? { ...r, ...v } : r)) : [...l, { id: uid(), title: v.title, text: v.text, photo: v.photo }]); setEdit(null) }} />
      )}
    </div>
  )
}
