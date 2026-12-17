import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import usePhoneSize from '../components/usePhoneSize'
import PetSwitch from './forest/PetSwitch'
import { hasSeen } from '../state/progress'
import scene from '../assets/v2/scene.webp'
import s from './Home.module.css'

const SW = 375, SH = 853
// 場景座標（Figma 主頁 375×853）：可點擊的發光星群與發光樹群
const ZONES = {
  sky: { x: 112, y: 92, w: 150, h: 130, label: '心靈天空', to: '/sky' },
  forest: { x: 92, y: 421, w: 194, h: 182, label: '規劃森林', to: '/forest' },
} as const
type Zone = keyof typeof ZONES

/** 主頁：夜空＋森林場景。依手機寬高「cover」等比縮放，場景裁切時偏向保留上方星空與中段樹林。 */
export default function Home() {
  const nav = useNavigate()
  const { w, h } = usePhoneSize()
  const [leaving, setLeaving] = useState<Zone | null>(null)
  const busy = useRef(false)
  const k = Math.max(w / SW, h / SH)
  const sw = SW * k, sh = SH * k
  const left = (w - sw) / 2, top = Math.max(h - sh, -(sh - h) * 0.15 - h * 0.01)

  const go = (z: Zone) => {
    if (busy.current) return
    const seen = hasSeen(z === 'sky' ? 'sky:entered' : 'forest:entered')
    const to = z === 'sky' ? (seen ? '/sky/menu' : '/sky') : (seen ? (hasSeen('forest:assessIntro') ? '/forest/menu' : '/forest/assess') : '/forest')
    // 第一次進入保留放大漸白過場；之後直接切過去
    if (seen) { nav(to, { state: { fromHome: true } }); return }
    busy.current = true; setLeaving(z)
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.setTimeout(() => nav(to, { state: { fromHome: true } }), reduce ? 0 : 950)
  }
  // 過場：以被點的區域為中心放大並漸白（簡單清楚為原則）
  const o = leaving ? ZONES[leaving] : null
  const origin = o ? `${left + ((o.x + o.w / 2) / SW) * sw}px ${top + ((o.y + o.h / 2) / SH) * sh}px` : '50% 50%'

  return (
    <>
      <div className={s.page}>
        <div className={`${s.zoom} ${leaving ? s.zooming : ''}`} style={{ transformOrigin: origin }}>
          <div className={s.stage} style={{ left, top, width: sw, height: sh }}>
            <img className={s.scene} src={scene} alt="夜空與森林場景" draggable={false} />
            {(Object.keys(ZONES) as Zone[]).map((z) => {
              const a = ZONES[z]
              return (
                <button key={z} className={s.zone} aria-label={a.label} onClick={() => go(z)}
                  style={{ left: `${(a.x / SW) * 100}%`, top: `${(a.y / SH) * 100}%`, width: `${(a.w / SW) * 100}%`, height: `${(a.h / SH) * 100}%` }}>
                  <i className={`${s.glow} ${z === 'forest' ? s.glowForest : ''}`} />
                </button>
              )
            })}
          </div>
        </div>
        <div className={`${s.white} ${leaving ? s.whiteOn : ''}`} />
        <div className={s.petTop}><PetSwitch /></div>
        <button className={s.props} onClick={() => nav('/props')}>道具</button>
      </div>
      <BottomNav />
    </>
  )
}
