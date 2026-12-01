import { useState } from 'react'
import Modal from './Modal'
import Photo from './Photo'
import Confirm from './Confirm'
import { CheckIcon, TrashIcon } from './Icons'
import u from './ui.module.css'

export interface RField { key: string; label: string; type: 'line' | 'area' | 'photo' | 'date'; placeholder?: string }

/** 「新增心情」「留下紀錄」共用：欄位 + 垃圾桶（刪除）+ 打勾（儲存） */
export default function RecordModal({ fields, initial, onSave, onDelete, onClose }: { fields: RField[]; initial: Record<string, string>; onSave: (v: Record<string, string>) => void; onDelete?: () => void; onClose: () => void }) {
  const [v, setV] = useState<Record<string, string>>(initial)
  const [ask, setAsk] = useState(false)
  const set = (k: string, val: string) => setV((o) => ({ ...o, [k]: val }))
  return (
    <Modal onClose={onClose} width={310}>
      {fields.map((f) => (
        <div key={f.key} style={{ marginBottom: 10 }}>
          <div className={u.name} style={{ marginBottom: 4 }}>{f.label}</div>
          {f.type === 'photo' ? <Photo value={v[f.key]} onChange={(x) => set(f.key, x)} height={157} />
            : f.type === 'area' ? <textarea className={u.input} rows={3} value={v[f.key] ?? ''} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />
            : <input className={u.input} type={f.type === 'date' ? 'date' : 'text'} value={v[f.key] ?? ''} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />}
        </div>
      ))}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
        {onDelete ? <button className={u.iconBtn} onClick={() => setAsk(true)} aria-label="刪除"><TrashIcon /></button> : <span />}
        <button className={u.iconBtn} style={{ background: 'var(--accent)', borderRadius: 12 }} onClick={() => onSave(v)} aria-label="儲存"><CheckIcon /></button>
      </div>
      {ask && <Confirm onNo={() => setAsk(false)} onYes={() => { setAsk(false); onDelete?.() }} />}
    </Modal>
  )
}
