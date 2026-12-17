// 電腦版：滑鼠改成微發光的圓圈，並留下漸淡的移動軌跡（觸控裝置不啟用）
export function initGlowCursor() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
  document.documentElement.classList.add('glow-cursor')
  const N = 9
  const dots: HTMLElement[] = []
  for (let i = 0; i <= N; i++) {
    const d = document.createElement('div')
    d.className = i === 0 ? 'gc-main' : 'gc-trail'
    if (i > 0) {
      const k = 1 - i / (N + 1)
      d.style.opacity = String(0.5 * k)
      d.style.setProperty('--s', String(0.35 + 0.65 * k))
    }
    d.style.opacity = i === 0 ? '0' : d.style.opacity
    document.body.appendChild(d)
    dots.push(d)
  }
  const pos = dots.map(() => ({ x: -100, y: -100 }))
  let mx = -100, my = -100, shown = false, raf = 0
  const tick = () => {
    pos[0].x += (mx - pos[0].x) * 0.35
    pos[0].y += (my - pos[0].y) * 0.35
    for (let i = 1; i <= N; i++) {
      pos[i].x += (pos[i - 1].x - pos[i].x) * 0.38
      pos[i].y += (pos[i - 1].y - pos[i].y) * 0.38
    }
    dots.forEach((d, i) => { d.style.transform = `translate(${pos[i].x}px, ${pos[i].y}px) translate(-50%, -50%) scale(var(--s, 1))` })
    raf = requestAnimationFrame(tick)
  }
  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY
    if (!shown) { shown = true; pos.forEach(p => { p.x = mx; p.y = my }); dots[0].style.opacity = '1'; raf = raf || requestAnimationFrame(tick) }
    const t = e.target as HTMLElement | null
    dots[0].classList.toggle('hot', !!t?.closest('button, a, [role="button"], input, textarea, select, label'))
  }, { passive: true })
  document.addEventListener('mouseleave', () => { dots[0].style.opacity = '0'; shown = false })
  window.addEventListener('mousedown', () => dots[0].classList.add('down'))
  window.addEventListener('mouseup', () => dots[0].classList.remove('down'))
}
