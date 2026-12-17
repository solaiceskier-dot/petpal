import { useNavigate } from 'react-router-dom'
import Intro from './Intro'
import TopBar from '../components/TopBar'
import BottomNav from '../components/BottomNav'
import StarIcon, { StarG } from '../components/StarIcon'
import { hasSeen, markSeen } from '../state/progress'
import s from './Areas.module.css'

const SkyArt = () => (
  <div style={{ position: 'relative', width: 200, height: 150 }}>
    <StarIcon color="#fffed4" size={62} rotate={-12} glow="#fffed4" style={{ position: 'absolute', left: 14, top: 6 }} />
    <StarIcon color="#f3ffde" size={88} rotate={14} glow="#f3ffde" style={{ position: 'absolute', left: 96, top: 30 }} />
    <StarIcon color="#f1f8ad" size={70} rotate={-8} glow="#f1f8ad" style={{ position: 'absolute', left: 10, top: 76 }} />
  </div>
)
const ForestArt = () => (
  <svg width="190" height="162" viewBox="0 -12 190 162" aria-hidden overflow="visible" style={{ filter: 'drop-shadow(0 0 14px rgba(190,255,190,.45))' }}>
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
    enter="進入天空" onEnter={() => { markSeen('sky:entered'); nav('/sky/menu') }} />
}
export function ForestIntro() {
  const nav = useNavigate()
  return <Intro kind="forest" title="規劃森林" art={<ForestArt />}
    body="面對毛孩逐漸老去或健康變化，提前做好準備能讓照護的每一天更安心，讓自己更能從容陪伴毛孩走上最後一哩路。"
    lead="在規劃森林，你可以：" bullets={['填寫寵物生活品質評估表，記錄毛孩照護狀況', '新增醫療、長照、禮儀機構，為長照和臨終預作準備']}
    enter="進入森林" onEnter={() => { markSeen('forest:entered'); nav(hasSeen('forest:assessIntro') ? '/forest/menu' : '/forest/assess') }} />
}

const CARDS = [
  { id: 'memory', t: '回憶', d: ['記錄與毛孩的珍貴回憶，', '整理一路走來的心情'], cls: s.memory },
  { id: 'places', t: '地點', d: ['規劃與毛孩的遊玩行程，', '重返喜愛的旅遊地點'], cls: s.places },
  { id: 'respite', t: '喘息', d: ['規劃屬於自己的放鬆行程，', '預留喘息的空間'], cls: s.respite },
]
/** 卡片底圖：依 Figma（291×164）繪製，寬度變化時以底部置中等比縮放裁切 */
const CardArt = ({ id }: { id: string }) => (
  <svg className={s.art} viewBox="0 0 291 164" preserveAspectRatio="xMidYMax slice" aria-hidden>
    {id === 'memory' && <>
      <StarG cx={154.1} cy={160.5} w={51.6} r={61.29} color="#f3ffde" />
      <StarG cx={33.5} cy={156.3} w={38.1} r={-18.04} color="#fefff5" />
      <StarG cx={258.9} cy={149.9} w={68.9} r={52.46} color="#fff5cb" />
      <StarG cx={200.3} cy={136.8} w={40} r={40.85} color="#fffcff" />
      <StarG cx={277} cy={90.9} w={47.1} r={-6.45} color="#f1f8ad" />
      <StarG cx={91.4} cy={149.9} w={61.6} r={80.83} color="#fffed4" />
    </>}
    {id === 'places' && <path transform="translate(-7.5 105.1)" fill="#8dbb88" d="M66.8456 24.382C44.0896 24.9503 12.8002 40.2646 0 47.8508L4.9779 68.4733H306.494L314.316 0.204259C309.576 -0.269611 295.685 -0.221778 278.049 3.76051C256.004 8.73837 182.048 35.7608 152.891 34.3386C123.735 32.9163 95.2905 23.6717 66.8456 24.382Z" />}
    {id === 'respite' && <>
      <ellipse cx={145.5} cy={180.3} rx={157.9} ry={55.9} fill="#ffbea3" />
      <ellipse cx={145.5} cy={193.4} rx={134.6} ry={55.9} fill="#fbd89f" />
      <ellipse cx={145.5} cy={206.6} rx={134.6} ry={55.9} fill="#fff2c0" />
    </>}
  </svg>
)

/** 心靈天空功能頁（回憶／地點／喘息入口；各功能頁於第 2 批製作） */
export function SkyMenu() {
  const nav = useNavigate()
  return (
    <div className={`scroll ${s.skyBg}`}>
      <TopBar title="心靈天空" bg="transparent" onBack={() => nav('/')} />
      <div className={s.cards}>
        {CARDS.map((c) => (
          <button key={c.id} className={`${s.card} ${c.cls}`} onClick={() => nav(`/sky/${c.id}`)}>
            <h2>{c.t}</h2><p>{c.d[0]}<br />{c.d[1]}</p>
            <CardArt id={c.id} />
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
