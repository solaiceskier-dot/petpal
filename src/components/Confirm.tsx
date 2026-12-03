import Modal from './Modal'
import u from './ui.module.css'
import o from './Confirm.module.css'
export default function Confirm({ text = '確定刪除？', yesLabel = '刪除', noLabel = '取消', onYes, onNo, outline }: { outline?: boolean; text?: string; yesLabel?: string; noLabel?: string; onYes: () => void; onNo: () => void }) {
  return (
    <Modal onClose={onNo} width={270} plain>
      <p style={{ margin: '-8px 0 20px', textAlign: 'center', fontSize: 14, fontWeight: 700 }}>{text}</p>
      {outline ? (
        <div className={o.row}>
          <button className={o.pill} onClick={onNo}>{noLabel}</button>
          <button className={`${o.pill} ${o.right}`} onClick={onYes}>{yesLabel}</button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 10 }}>
          <button className={`${u.btn} ${u.ghost}`} style={{ fontSize: 14 }} onClick={onNo}>{noLabel}</button>
          <button className={u.btn} style={{ fontSize: 14 }} onClick={onYes}>{yesLabel}</button>
        </div>
      )}
    </Modal>
  )
}
