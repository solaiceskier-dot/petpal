import { useEffect } from 'react'
import s from './Toast.module.css'
export default function Toast({ text, onDone }: { text: string; onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 1600); return () => clearTimeout(t) }, [onDone])
  return <div className={s.toast}>{text}</div>
}
