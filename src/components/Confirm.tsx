import Modal from './Modal'
import u from './ui.module.css'
export default function Confirm({ text = '確定刪除？', onYes, onNo }: { text?: string; onYes: () => void; onNo: () => void }) {
  return (
    <Modal onClose={onNo} width={260}>
      <p style={{ margin: '4px 0 20px', textAlign: 'center', fontSize: 14, fontWeight: 700 }}>{text}</p>
      <div style={{ display: 'flex', gap: 10 }}>
        <button className={`${u.btn} ${u.ghost}`} style={{ fontSize: 14 }} onClick={onNo}>取消</button>
        <button className={u.btn} style={{ fontSize: 14 }} onClick={onYes}>刪除</button>
      </div>
    </Modal>
  )
}
