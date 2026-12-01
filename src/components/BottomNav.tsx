import { useNavigate } from 'react-router-dom'
import map from '../assets/home/nav-map-a.svg'
import mapB from '../assets/home/nav-map-b.svg'
import bag from '../assets/home/nav-bag.svg'
import book from '../assets/home/nav-book.svg'
import person from '../assets/home/nav-person.svg'
import s from './BottomNav.module.css'

export default function BottomNav({ onLocked }: { onLocked?: (label: string) => void }) {
  const nav = useNavigate()
  return (
    <nav className={s.nav}>
      <div className={s.row}>
        <button className={s.item} onClick={() => nav('/')}>
          <span className={s.icon}>
            <img src={map} style={{ inset: '63.89% 13.89% 13.89% 13.89%' }} alt="" />
            <img src={mapB} style={{ inset: '13.89% 29.17% 30.56% 29.17%' }} alt="" />
          </span>旅圖
        </button>
        <button className={s.item} onClick={() => onLocked?.('背包')}><span className={s.icon}><img src={bag} style={{ inset: '13.19% 18.06%' }} alt="" /></span>背包</button>
        <button className={s.item} onClick={() => onLocked?.('學習')}><span className={s.icon}><img src={book} style={{ inset: '17.5% 13.19% 16.67% 13.19%' }} alt="" /></span>學習</button>
        <button className={s.item} onClick={() => onLocked?.('個人')}><span className={s.icon}><img src={person} style={{ inset: '13.19% 16.67% 13.89% 16.67%' }} alt="" /></span>個人</button>
      </div>
    </nav>
  )
}
