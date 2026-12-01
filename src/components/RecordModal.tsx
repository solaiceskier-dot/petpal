import { useState } from 'react'
import Modal from './Modal'
import Photo from './Photo'
import Confirm from './Confirm'
import { SaveCheckIcon, TrashIcon } from './Icons'
import u from './ui.module.css'

export interface RField { key: string; label: string; type: 'line' | 'area' | 'photo' | 'date'; placeholder?: string }

/** 「新增心情」「留下紀錄」共用：日期／心情／照片上傳，左下垃圾桶、右下打勾儲存 */
export default function RecordModal({ fields, initial, isNew, onSave, onDelete, onClose }: { fields: RField[]; initial: Record<string, string>; isNew?: boolean; onSave: (v: Record<string, string>) => void; onDelete: () => void; onClose: () => void }) {
  const [v, setV] = useState<Record<string, string>>(initial)
  const [ask, setAsk] = useState(false)
  const set = (k: string, val: string) => setV((o) => ({ ...o, [k]: val }))
  return (
    <Modal onClose={onClose} width={310} plain>
      <div style={{ margin: -12 }}>
        {fields.map((f) => (
          <div key={f.key}>
            <div className={u.fieldLabel} style={{ marginTop: 6 }}>{f.label}</div>
            {f.type === 'photo' ? <Photo value={v[f.key]} onChange={(x) => set(f.key, x)} height={157} />
              : f.type === 'area' ? <textarea className={u.input} rows={3} value={v[f.key] ?? ''} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />
              : <input className={u.input} type={f.type === 'date' ? 'date' : 'text'} value={v[f.key] ?? ''} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />}
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
          <button className={u.iconBtn} onClick={() => (isNew ? onClose() : setAsk(true))} aria-label="刪除"><TrashIcon width={26} height={26} /></button>
          <button className={u.iconBtn} onClick={() => onSave(v)} aria-label="儲存"><SaveCheckIcon /></button>
        </div>
      </div>
      {ask && <Confirm onNo={() => setAsk(false)} onYes={() => { setAsk(false); onDelete() }} />}
    </Modal>
  )
}
