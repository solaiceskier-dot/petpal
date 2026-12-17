import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './styles/global.css'
import { initGlowCursor } from './cursor'

// 電腦版：視窗比手機外框矮時，整個外框等比縮小，內容不會被切掉
function fit() {
  const h = window.innerHeight, w = window.innerWidth
  const s = w >= 440 ? Math.min(1, (h - 24) / 844) : 1
  document.documentElement.style.setProperty('--fit', String(Math.max(0.5, s)))
}
initGlowCursor()
fit()
window.addEventListener('resize', fit)
function phoneH() {
  const el = document.querySelector('.phone') as HTMLElement | null
  if (el) document.documentElement.style.setProperty('--ph', el.clientHeight + 'px')
}
phoneH()
window.addEventListener('resize', phoneH)
new MutationObserver(phoneH).observe(document.body, { childList: true, subtree: true })

createRoot(document.getElementById('root')!).render(
  <HashRouter><App /></HashRouter>,
)
