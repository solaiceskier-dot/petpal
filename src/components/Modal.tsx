import type { ReactNode } from 'react'
import s from './Modal.module.css'

/** 半透明灰底視窗，點視窗外關閉 */
export default function Modal({ onClose, children, width = 304 }: { onClose: () => void; children: ReactNode; width?: number }) {
  return (
    <div className={s.backdrop} onClick={onClose}>
      <div className={s.box} style={{ width }} onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  )
}
