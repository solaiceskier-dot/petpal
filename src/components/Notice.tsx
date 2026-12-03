import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { host } from './portal'
import s from './Notice.module.css'

/** 儲存通知（Figma「資料已儲存！」）：置中的小視窗，約 1.3 秒後自動消失 */
export default function Notice({ text, onDone, ms = 1300 }: { text: string; onDone: () => void; ms?: number }) {
  useEffect(() => { const t = setTimeout(onDone, ms); return () => clearTimeout(t) }, [onDone, ms])
  return createPortal(<div className={s.wrap}><div className={s.card} role="status">{text}</div></div>, host())
}
