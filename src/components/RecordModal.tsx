import { useState } from 'react'
import Modal from './Modal'
import Photo from './Photo'
import Confirm from './Confirm'
import { SaveCheckIcon } from './Icons'
import u from './ui.module.css'

export interface RField { key: string; label: string; type: 'line' | 'area' | 'photo' | 'date'; placeholder?: string }

/** 「新增心情」「留下紀錄」共用修改視窗：日期／心情／照片上傳，右下打勾儲存。
 * 內容有更動就點外面關閉時，會先詢問是否退出（比照滿版修改頁）。刪除不在這裡，放在檢視視窗。 */
export default function RecordModal({ fields, initial, onSave, onClose }: { fields: RField[]; initial: Record<string, string>; onSave: (v: Record<string, string>) => void; onClose: () => void }) {
  const [v, setV] = useState<Record<string, string>>(initial)
  const [askLeave, setAskLeave] = useState(false)
  const dirty = JSON.stringify(v) !== JSON.stringify(initial)
  const set = (k: string, val: string) => setV((o) => ({ ...o, [k]: val }))
  return (
    <Modal onClose={() => (dirty ? setAskLeave(true) : onClose())} width={310} plain>
      <div style={{ margin: -12 }}>
        {fields.map((f) => (
          <div key={f.key}>
            <div className={u.fieldLabel} style={{ marginTop: 6 }}>{f.label}</div>
            {f.type === 'photo' ? <Photo value={v[f.key]} onChange={(x) => set(f.key, x)} height={157} />
              : f.type === 'area' ? <textarea className={u.input} rows={3} value={v[f.key] ?? ''} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />
              : <input className={u.input} type={f.type === 'date' ? 'date' : 'text'} value={v[f.key] ?? ''} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />}
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
          <button className={u.iconBtn} onClick={() => onSave(v)} aria-label="儲存"><SaveCheckIcon /></button>
        </div>
      </div>
      {askLeave && <Confirm text="尚未儲存，確定離開？" yesLabel="離開" noLabel="繼續編輯" onNo={() => setAskLeave(false)} onYes={() => { setAskLeave(false); onClose() }} />}
    </Modal>
  )
}
