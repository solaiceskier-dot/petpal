import { useState } from 'react'
import Modal from './Modal'
import Confirm from './Confirm'
import { PencilIcon, TrashIcon } from './Icons'
import u from './ui.module.css'

const mdate = (d: string) => (d ? d.slice(5).replace('-', '/') : '')

/** 檢視視窗（心情／紀錄）：整個畫面壓暗、卡片放大，一次看到日期、心情與大張照片。
 * 右上鉛筆進入修改；左下垃圾桶刪除（先確認）。 */
export default function RecordView({ date, text, photo, onEdit, onDelete, onClose }: { date: string; text: string; photo?: string; onEdit: () => void; onDelete: () => void; onClose: () => void }) {
  const [ask, setAsk] = useState(false)
  return (
    <Modal onClose={onClose} width={344} plain>
      <div style={{ margin: -8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 14, fontWeight: 700 }}>{mdate(date)}</span>
          <button className={u.iconBtn} onClick={onEdit} aria-label="編輯"><PencilIcon width={20} height={20} /></button>
        </div>
        {text && <p style={{ margin: '12px 0', whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: '24px' }}>{text}</p>}
        {photo && <img src={photo} alt="" style={{ display: 'block', width: '100%', maxHeight: 300, objectFit: 'cover', borderRadius: 20, marginTop: text ? 0 : 12 }} />}
        <div style={{ display: 'flex', marginTop: 16 }}>
          <button className={u.iconBtn} onClick={() => setAsk(true)} aria-label="刪除"><TrashIcon width={26} height={26} /></button>
        </div>
      </div>
      {ask && <Confirm onNo={() => setAsk(false)} onYes={() => { setAsk(false); onDelete() }} />}
    </Modal>
  )
}
