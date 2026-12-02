import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { host } from './portal'
import s from './Toast.module.css'
export default function Toast({ text, onDone }: { text: string; onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 1600); return () => clearTimeout(t) }, [onDone])
  return createPortal(<div className={s.toast}>{text}</div>, host())
}
