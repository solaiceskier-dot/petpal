import Modal from './Modal'
import s from './DangerConfirm.module.css'

/** 確認視窗（Figma 刪除確認／移除確認）：標題、說明、取消（外框）＋紅色確認鈕 */
export default function DangerConfirm({ title, body, yesLabel, noLabel = '取消', onYes, onNo }: { title: string; body: string; yesLabel: string; noLabel?: string; onYes: () => void; onNo: () => void }) {
  return (
    <Modal onClose={onNo} width={292} plain>
      <div className={s.box}>
        <h3>{title}</h3>
        <p>{body}</p>
        <div className={s.row}>
          <button className={s.no} onClick={onNo}>{noLabel}</button>
          <button className={s.yes} onClick={onYes}>{yesLabel}</button>
        </div>
      </div>
    </Modal>
  )
}
