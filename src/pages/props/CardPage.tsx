import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BottomNav from '../../components/BottomNav'
import { CheckIcon } from '../../components/Icons'
import { awardProp, CATALOG, peekProp, type PropCat } from './catalog'
import medBack from '../../assets/v2/cards/med-back.svg'
import careBack from '../../assets/v2/cards/care-a.svg'
import mindBack from '../../assets/v2/props/hk.svg'
import s from '../forest/forest.module.css'

const DOTS = [
  { x: 36, y: 186, c: '#9fd3c2' }, { x: 348, y: 186, c: '#f4b880' }, { x: 20, y: 366, c: '#c9c4ee' }, { x: 364, y: 396, c: '#f4b880' },
  { x: 46, y: 571, c: '#9fd3c2' }, { x: 341, y: 576, c: '#fbe3a0' }, { x: 52, y: 56, c: '#f4b880' }, { x: 332, y: 56, c: '#9fd3c2' },
  { x: 300, y: 130, c: '#c9c4ee', r: 30 }, { x: 24, y: 130, c: '#f4b880', r: -40 }, { x: 28, y: 470, c: '#c9c4ee', r: 25 },
]
const BACK = { med: medBack, care: careBack, mind: mindBack } as const

/** 醫療／長照／心靈共用的道具卡翻卡頁（Figma 638:8287／638:8462／779:12252）：搖擺→點按→花瀑→翻面 */
export default function CardPage({ cat, pid, source, badge, homeLabel, onHome, random }: { cat: 'med' | 'care' | 'mind'; pid: string; source: string; badge: string; homeLabel: string; onHome: () => void; random?: boolean }) {
  const nav = useNavigate()
  const [got, setGot] = useState(() => peekProp(cat as PropCat, pid))
  const [flip, setFlip] = useState(() => !!got)
  const [burst, setBurst] = useState(false)
  const prop = got ?? CATALOG[cat][0]
  const conf = useRef(Array.from({ length: 22 }, (_, i) => ({ dx: (Math.random() - 0.5) * 340, dy: -60 - Math.random() * 260, c: ['#f4b880', '#9fd3c2', '#fbe3a0', '#c9c4ee'][i % 4], l: 30 + Math.random() * 40 }))).current
  const open = () => { if (flip) return; setBurst(true); setTimeout(() => { setGot(awardProp(cat, source, pid, random) ?? CATALOG[cat][CATALOG[cat].length - 1]); setFlip(true) }, 350) }
  return (
    <div className={`${s.cardPg} ${cat === 'care' ? s.care : cat === 'mind' ? s.mind : ''}`}>
      <div className={s.glow} />
      {DOTS.map((d, i) => <i key={i} className={`${s.dot} ${d.r ? s.r : ''}`} style={{ left: d.x, top: d.y, background: d.c, transform: d.r ? `rotate(${d.r}deg)` : undefined }} />)}
      {!flip ? <><h2>翻開這次拜訪<br />獲得的道具卡！</h2><p className={s.sub2}>點一下卡片就能翻開</p></> : <><h2>獲得新的道具卡！</h2><span className={s.ok2}><CheckIcon width={14} height={14} />已放入道具箱</span></>}
      <div className={s.stageC}>
        {burst && conf.map((c, i) => <i key={i} className={`${s.cf} ${s.go}`} style={{ left: `${c.l}%`, top: '60%', background: c.c, ['--dx' as string]: `${c.dx}px`, ['--dy' as string]: `${c.dy}px` }} />)}
        <div className={`${s.tiltW} ${flip ? s.t2 : ''}`}>
          <div className={`${s.behind} ${flip ? s.gone : ''}`} />
          <div className={`${s.flip} ${flip ? s.f : ''}`} onClick={open} role="button" aria-label="翻開道具卡">
            <div className={`${s.face} ${s.back1}`}>
              <span className={s.badge}>{badge}</span>
              <span className={s.ring}><i className={cat === 'care' ? '' : s.k}><img src={BACK[cat]} alt="" /></i></span>
              <b>NO. ？？</b><small>這次拜訪換到了什麼呢？</small>
              {[[24, 60], [226, 76], [34, 250], [216, 238], [120, 300]].map(([x, y], i) => <span key={i} className={s.sp} style={{ left: x, top: y }} />)}
            </div>
            <div className={`${s.face} ${s.front} ${cat === 'mind' ? s.frontMind : ''}`}>
              <div className={s.pic}><em>NO.{prop.no}</em><img src={prop.img} alt="" style={cat === 'mind' ? { width: 140, height: 128, objectFit: 'contain' } : { width: 84, height: 76, objectFit: 'contain' }} /></div>
              {cat === 'mind' ? <><h3>{prop.name}</h3><p>{prop.what}</p></> : <>
                <h3>{prop.name}<span>{prop.tag}</span></h3>
                <h5>它是什麼？</h5><p>{prop.what}</p><h5>什麼時候用？</h5><p>{prop.when}</p><h5>大概多少錢？</h5><p>{prop.price}</p></>}
            </div>
          </div>
        </div>
      </div>
      <div className={s.cardBtns}>
        {!flip ? <button className={s.o} onClick={open}>翻開道具卡</button> : <><button className={s.o} onClick={() => nav('/props')}>去道具箱看看</button><button className={s.w} onClick={onHome}>{homeLabel}</button></>}
      </div>
      <BottomNav />
    </div>
  )
}
