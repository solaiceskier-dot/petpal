import { useNavigate } from 'react-router-dom'
import BottomNav from '../components/BottomNav'
import usePhoneHeight from '../components/usePhoneHeight'
import f1 from '../assets/home/forest-1.svg'
import f2 from '../assets/home/forest-2.svg'
import f3 from '../assets/home/forest-3.svg'
import f4 from '../assets/home/forest-4.svg'
import valley from '../assets/home/valley.svg'
import garden from '../assets/home/garden.svg'
import harbor from '../assets/home/harbor.svg'
import hollow from '../assets/home/hollow.svg'
import s from './Home.module.css'

export default function Home() {
  const nav = useNavigate()
  const go = (sec: string, sub: string) => nav(`/s/${sec}/${sub}`)
  const ph = usePhoneHeight()
  // 設計稿是 390×844；可視高度不夠（iPhone Safari 約 664）時整張地圖等比縮小，確保五個區塊與「我的旅程」都在底部導覽上方
  const k = Math.min(1, Math.max(0.55, (ph - 84) / 729))
  return (
    <>
      <div className={s.page}>
        <div className={s.stage} style={{ transform: `scale(${k})` }}>
        <h1 className={s.title}>毛孩小旅圖</h1>

        <button className={s.zone} style={{ left: 44.43, top: 84.07, width: 153.87, height: 202.08 }} onClick={() => go('forest', '1-1')}>
          <div className={s.art} style={{ left: 14.11, top: 31.29, width: 136.88, height: 131.08 }}>
            <img src={f1} style={{ left: 0, top: 57.13, width: 54.77, height: 73.95 }} alt="" />
            <img src={f2} style={{ left: 29.53, top: 14.65, width: 69.19, height: 116.42 }} alt="" />
            <img src={f3} style={{ left: 58.24, top: 62.83, width: 78.64, height: 65.1 }} alt="" />
            <img src={f4} style={{ left: 89.92, top: 105.57, width: 24.1, height: 25.51 }} alt="" />
          </div>
          <span className={s.tag} style={{ left: 34.47, top: 170.08, background: 'var(--forest)' }}>醫護森林</span>
        </button>

        <button className={s.zone} style={{ right: 22.08, top: 208.2, width: 154.78, height: 155.86 }} onClick={() => go('valley', '2-1')}>
          <img className={s.abs} src={valley} style={{ left: 0, top: 44.42, width: 129.58, height: 66.32 }} alt="" />
          <span className={s.tag} style={{ left: 20.79, top: 123.86, background: 'var(--valley)' }}>長照山谷</span>
        </button>

        <button className={s.zone} style={{ left: 8.23, top: 364.08, width: 150.49, height: 156.8 }} onClick={() => go('garden', '3-1')}>
          <img className={s.abs} src={garden} style={{ left: 47.93, top: 0, width: 101.92, height: 62.64 }} alt="" />
          <span className={s.tag} style={{ left: 54.83, top: 74.95, background: 'var(--garden)' }}>回憶花園</span>
        </button>

        <button className={s.zone} style={{ right: 35.89, top: 380.1, width: 151.17, height: 166.84 }} onClick={() => go('harbor', '4-1')}>
          <img className={s.abs} src={harbor} style={{ left: 0, top: 29.76, width: 120.38, height: 96.6 }} alt="" />
          <span className={s.tag} style={{ left: 15.58, top: 134.84, background: 'var(--harbor)' }}>道別港灣</span>
        </button>

        <button className={s.zone} style={{ left: 81.02, top: 530.94, width: 108.07, height: 120.92 }} onClick={() => go('hollow', '5-1')}>
          <img className={s.abs} src={hollow} style={{ left: 9.24, top: 23.38, width: 97.31, height: 100.38 }} alt="" />
          <span className={s.tag} style={{ left: 13.89, top: 140.09, background: 'var(--hollow)' }}>心靈樹洞</span>
        </button>

        <button className={s.journey} onClick={() => nav('/journey')}>我的旅程</button>
        </div>
      </div>
      <BottomNav />
    </>
  )
}
