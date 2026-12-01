import { useState } from 'react'
import { useStored, uid } from '../data/storage'
import { useSeen } from '../state/progress'
import Modal from '../components/Modal'
import RecordModal from '../components/RecordModal'
import EditableText from '../components/EditableText'
import { HelpIcon, PencilIcon } from '../components/Icons'
import u from '../components/ui.module.css'
import s from './ListSub.module.css'

const INTRO = '如果回憶可以握在手中，會是什麼物件呢？\n\n拼貼相簿、毛孩故事書、放滿物件的回憶盒、印有照片的T-shirt、手繪明信片……整理手邊材料，動手做出屬於你和毛孩的紀念小物吧！'
const MATERIALS = ['毛孩照片', '卡紙', '色紙、美術用紙、貼紙', '彩色筆、色鉛筆', '打洞機', '活頁圈']
const STEPS = [
  '將卡紙和美術用紙裁成喜歡的大小，作為小書的封面、封底和內頁。',
  '挑選喜歡的照片，貼在內頁上。可以按照主題、時間等分類，也可以按照你喜歡的方式編排。',
  '用色紙、貼紙和彩色筆裝飾，再寫下照片背後的小故事或當時的心情。',
  '將封面、內頁和封底對齊，在同一側打孔，方便後續裝訂。',
  '將活頁圈穿過孔洞並扣好，一本專屬毛孩的回憶小書就完成啦！',
]
const FIELDS = [
  { key: 'date', label: '日期', type: 'date' as const },
  { key: 'text', label: '心情', type: 'area' as const },
  { key: 'photo', label: '照片上傳', type: 'photo' as const },
]
interface Rec { id: string; date: string; text: string; photo: string }
const mdate = (d: string) => (d ? d.slice(5).replace('-', '/') : '')
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

export default function Keepsake() {
  const [introSeen, markIntro] = useSeen('intro:3-3')
  const [title, setTitle] = useStored('title:3-3', '紀念小物')
  const [recs, setRecs] = useStored<Rec[]>('keepsake:records', [])
  const [edit, setEdit] = useState<{ rec: Rec | null } | null>(null)
  const [view, setView] = useState<Rec | null>(null)
  const [help, setHelp] = useState(false)

  if (!introSeen) {
    return (
      <div className={s.page}>
        <h2 className={s.title}>{title}</h2>
        <p className={s.introText}>{INTRO}</p>
        <button className={u.btn} onClick={markIntro}>動手做做</button>
      </div>
    )
  }
  const latest = recs[recs.length - 1] ?? null
  return (
    <div className={s.page}>
      <div className={s.titleRow}>
        <h2 className={s.title}><EditableText value={title} onSave={setTitle} /></h2>
        <button className={s.help} onClick={() => setHelp(true)} aria-label="說明"><HelpIcon width={20} height={20} /></button>
      </div>
      <div className={u.card} style={{ padding: '16px 16px 18px' }}>
        <div className={s.nameRow}>
          <div className={s.cardName} style={{ flex: 1 }}>照片小書</div>
          {latest && <button className={u.iconBtn} onClick={() => setEdit({ rec: latest })} aria-label="編輯紀錄"><PencilIcon width={18} height={18} /></button>}
        </div>
        <div className={u.label}>材料</div>
        <div className={u.value}>{MATERIALS.join('\n')}</div>
        <div className={u.label}>步驟</div>
        <ol style={{ margin: 0, paddingLeft: 20 }}>{STEPS.map((t) => <li key={t} className={u.value}>{t}</li>)}</ol>
        {recs.length > 0 && (
          <>
            <div className={u.label}>我的紀錄</div>
            <div className={s.moods} style={{ marginTop: 4 }}>
              {recs.map((r) => (
                <button key={r.id} className={s.mood} onClick={() => setView(r)}>
                  <span className={s.moodImg}>{r.photo ? <img src={r.photo} alt="" /> : <em>{r.text.slice(0, 6) || '紀錄'}</em>}</span>
                  <small>{mdate(r.date)}</small>
                </button>
              ))}
            </div>
          </>
        )}
        <button className={u.btn} style={{ marginTop: 16 }} onClick={() => setEdit({ rec: null })}>留下紀錄</button>
        <p className={u.hint}>替做好的紀念小物拍張照、寫點字，完成任務</p>
      </div>

      {help && <Modal onClose={() => setHelp(false)}><p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{INTRO}</p></Modal>}
      {view && (
        <Modal onClose={() => setView(null)} width={310} plain>
          <div style={{ margin: -12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12 }}>{mdate(view.date)}</span>
              <button className={u.iconBtn} onClick={() => { setEdit({ rec: view }); setView(null) }} aria-label="編輯"><PencilIcon width={18} height={18} /></button>
            </div>
            <p style={{ margin: '10px 0', whiteSpace: 'pre-wrap' }}>{view.text}</p>
            {view.photo && <img src={view.photo} alt="" className={s.cardPhoto} style={{ marginTop: 0 }} />}
          </div>
        </Modal>
      )}
      {edit && (
        <RecordModal fields={FIELDS} isNew={!edit.rec} onClose={() => setEdit(null)}
          initial={edit.rec ? { date: edit.rec.date, text: edit.rec.text, photo: edit.rec.photo } : { date: todayStr(), text: '', photo: '' }}
          onDelete={() => { setRecs((l) => l.filter((r) => r.id !== edit.rec!.id)); setEdit(null) }}
          onSave={(v) => { setRecs((l) => edit.rec ? l.map((r) => (r.id === edit.rec!.id ? { ...r, ...v } : r)) : [...l, { id: uid(), date: v.date, text: v.text, photo: v.photo }]); setEdit(null) }} />
      )}
    </div>
  )
}
