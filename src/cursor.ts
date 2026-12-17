// 電腦版：滑鼠改成微發光的圓圈（觸控裝置不啟用）
export function initGlowCursor() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
  document.documentElement.classList.add('glow-cursor')
  const d = document.createElement('div')
  d.className = 'gc-main'
  d.style.opacity = '0'
  document.body.appendChild(d)
  let mx = -100, my = -100, x = -100, y = -100, shown = false, raf = 0
  const tick = () => {
    x += (mx - x) * 0.35
    y += (my - y) * 0.35
    d.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
    raf = requestAnimationFrame(tick)
  }
  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY
    if (!shown) { shown = true; x = mx; y = my; d.style.opacity = '1'; raf = raf || requestAnimationFrame(tick) }
    d.classList.toggle('hot', !!(e.target as HTMLElement | null)?.closest('button, a, [role="button"], input, textarea, select, label'))
  }, { passive: true })
  document.addEventListener('mouseleave', () => { d.style.opacity = '0'; shown = false })
  window.addEventListener('mousedown', () => d.classList.add('down'))
  window.addEventListener('mouseup', () => d.classList.remove('down'))
}
