import type { ReactNode } from 'react'
import s from './Modal.module.css'

/** 半透明灰底視窗，點視窗外關閉。說明視窗用各區輔色底；表單視窗用 plain（白底） */
export default function Modal({ onClose, children, width = 304, plain = false }: { onClose: () => void; children: ReactNode; width?: number; plain?: boolean }) {
  return (
    <div className={s.backdrop} onClick={onClose}>
      <div className={s.box} style={{ width, background: plain ? '#fff' : 'var(--accent-soft, #fff)' }} onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  )
}
