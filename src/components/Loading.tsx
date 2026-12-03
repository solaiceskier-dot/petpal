import { createPortal } from 'react-dom'
import { host } from './portal'
import s from './Loading.module.css'

/** 載入動畫：四顆圓點依序輪流變綠，變色的那一刻該圓點會上下彈跳。
 * inline＝放在頁面內（深色文字）；overlay＝全螢幕暗化遮罩（白字，照 Figma loading 畫面） */
export default function Loading({ variant = 'inline', tone, label = '正在載入頁面•••', background }: { variant?: 'inline' | 'overlay'; tone?: 'light' | 'dark'; label?: string; background?: string }) {
  const light = tone ? tone === 'light' : variant === 'overlay'
  const body = (
    <div className={`${s.box} ${light ? s.light : s.dark}`} role="status" aria-live="polite">
      <div className={s.dots} aria-hidden>{[0, 1, 2, 3].map((i) => <i key={i} style={{ animationDelay: `${i * 0.3}s` }} />)}</div>
      <p>{label}</p>
    </div>
  )
  if (variant === 'inline') return body
  return createPortal(<div className={s.overlay} style={background ? { backgroundImage: `url(${background})` } : undefined}><div className={s.shade} />{body}</div>, host())
}
