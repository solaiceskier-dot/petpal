import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { host } from './portal'
import s from './Modal.module.css'

/** 半透明灰底視窗，點視窗外關閉。掛到手機框最上層（portal），整個畫面壓暗、不受捲動或卡片 transform 影響。
 * 說明視窗用各區輔色底；表單視窗用 plain（白底） */
export default function Modal({ onClose, children, width = 304, plain = false }: { onClose: () => void; children: ReactNode; width?: number; plain?: boolean }) {
  return createPortal(
    <div className={s.backdrop} onClick={onClose}>
      <div className={s.box} style={{ width, background: plain ? '#fff' : 'var(--accent-soft, #fff)' }} onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>,
    host(),
  )
}
