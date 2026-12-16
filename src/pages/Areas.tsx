import { useNavigate } from 'react-router-dom'
import Intro from './Intro'
import TopBar from '../components/TopBar'
import BottomNav from '../components/BottomNav'
import s from './Areas.module.css'

const STAR = '50,8 61,38 93,38 67,57 77,89 50,70 23,89 33,57 7,38 39,38'
const Star = ({ c, size, x, y, r }: { c: string; size: number; x: number; y: number; r: number }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute', left: x, top: y, transform: `rotate(${r}deg)`, filter: `drop-shadow(0 0 10px ${c})` }} aria-hidden>
    <polygon points={STAR} fill={c} stroke={c} strokeWidth="12" strokeLinejoin="round" />
  </svg>
)
const SkyArt = () => (
  <div style={{ position: 'relative', width: 200, height: 150 }}>
    <Star c="#fbd9f5" size={62} x={14} y={6} r={-12} />
    <Star c="#d9f4a6" size={88} x={96} y={30} r={14} />
    <Star c="#dfe46a" size={70} x={10} y={76} r={-8} />
  </div>
)
const ForestArt = () => (
  <svg width="190" height="150" viewBox="0 0 190 150" aria-hidden style={{ filter: 'drop-shadow(0 0 14px rgba(190,255,190,.45))' }}>
    <rect x="30" y="110" width="22" height="26" rx="4" fill="#c7a3a0" />
    <ellipse cx="42" cy="82" rx="34" ry="44" fill="#a6dc9b" />
    <rect x="88" y="52" width="7" height="84" rx="3" fill="#b07c7c" />
    <path d="M91 86 78 70M91 78l12-14M91 100l-10-10" stroke="#b07c7c" strokeWidth="5" strokeLinecap="round" />
    <ellipse cx="92" cy="58" rx="42" ry="56" fill="#63b075" transform="translate(0 -4)" />
    <rect x="88" y="62" width="7" height="74" rx="3" fill="#b07c7c" />
    <path d="M91 96 78 80M91 88l12-14" stroke="#b07c7c" strokeWidth="5" strokeLinecap="round" />
    <circle cx="146" cy="92" r="22" fill="#a9c97c" /><circle cx="124" cy="98" r="18" fill="#a9c97c" /><circle cx="166" cy="102" r="16" fill="#a9c97c" />
    <path d="M146 112v22M146 124l-10-10M146 124l10-10" stroke="#c8a1a0" strokeWidth="7" strokeLinecap="round" />
  </svg>
)

export function SkyIntro() {
  const nav = useNavigate()
  return <Intro kind="sky" title="心靈天空" art={<SkyArt />}
    body="打理毛孩生活大小事時，往往會有身心俱疲的時刻。別忘了留點時間讓自己和毛孩都好好放鬆，陪伴的路才能走得長遠。"
    lead="在心靈天空，你可以：" bullets={['記錄與毛孩的珍貴回憶，整理一路走來的心情', '規劃與毛孩的遊玩行程，重返喜愛的旅遊地點', '規劃屬於自己的放鬆行程，預留喘息的空間']}
    enter="進入天空" onEnter={() => nav('/sky/menu')} />
}
export function ForestIntro() {
  const nav = useNavigate()
  return <Intro kind="forest" title="規劃森林" art={<ForestArt />}
    body="面對毛孩逐漸老去或健康變化，提前做好準備能讓照護的每一天更安心，讓自己更能從容陪伴毛孩走上最後一哩路。"
    lead="在規劃森林，你可以：" bullets={['填寫寵物生活品質評估表，記錄毛孩照護狀況', '新增醫療、長照、禮儀機構，為長照和臨終預作準備']}
    enter="進入森林" onEnter={() => nav('/forest/menu')} />
}

const CARDS = [
  { id: 'memory', t: '回憶', d: ['記錄與毛孩的珍貴回憶，', '整理一路走來的心情'], cls: s.memory },
  { id: 'places', t: '地點', d: ['規劃與毛孩的遊玩行程，', '重返喜愛的旅遊地點'], cls: s.places },
  { id: 'respite', t: '喘息', d: ['規劃屬於自己的放鬆行程，', '預留喘息的空間'], cls: s.respite },
]
/** 心靈天空功能頁（回憶／地點／喘息入口；各功能頁於第 2 批製作） */
export function SkyMenu() {
  const nav = useNavigate()
  return (
    <div className={`scroll ${s.skyBg}`}>
      <TopBar title="心靈天空" bg="transparent" onBack={() => nav('/sky')} />
      <div className={s.cards}>
        {CARDS.map((c) => (
          <button key={c.id} className={`${s.card} ${c.cls}`} onClick={() => nav(`/sky/${c.id}`)}>
            <h2>{c.t}</h2><p>{c.d[0]}<br />{c.d[1]}</p>
            {c.id === 'memory' && <span className={s.stars}><b /><b /><b /><b /><b /></span>}
            {c.id === 'places' && <span className={s.hill} />}
            {c.id === 'respite' && <span className={s.arcs} />}
          </button>
        ))}
      </div>
      <BottomNav />
    </div>
  )
}

/** 尚未製作的子頁（依批次逐步完成） */
export function Stub({ title, note }: { title: string; note: string }) {
  const nav = useNavigate()
  return (
    <div className={`scroll ${s.stub}`}>
      <TopBar title={title} onBack={() => nav(-1)} />
      <p>{note}</p>
      <BottomNav />
    </div>
  )
}
