import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import BottomNav from '../../components/BottomNav'
import { BackIcon } from '../../components/Icons'
import { host } from '../../components/portal'
import StarIcon from '../../components/StarIcon'
import { hasSeen, markSeen } from '../../state/progress'
import { CAT_INFO, CATALOG, loadGot, type PropCard, type PropCat } from './catalog'
import m from '../../components/Modal.module.css'
import s from './props.module.css'

const CATS: PropCat[] = ['med', 'care', 'rite']

/** 我的道具箱：醫療／長照／禮儀三類道具卡。預設先看醫療；未獲得顯示取得方式，已獲得顯示詳細 */
export default function Props() {
  const nav = useNavigate()
  const loc = useLocation()
  const [cat, setCat] = useState<PropCat>('med')
  const [open, setOpen] = useState<{ cat: PropCat; card: PropCard; got: boolean } | null>(null)
  const [, bump] = useState(0)
  const got = useMemo(() => loadGot(), [])
  const info = CAT_INFO[cat]
  const total = CATALOG[cat].length
  const mine = (c: PropCat) => got.filter((g) => g.cat === c)
  const n = mine(cat).length
  // 已獲得的依獲取日期新到舊排前面，其餘依編號
  const ordered = useMemo(() => {
    const have = got.filter((g) => g.cat === cat).sort((a, b) => b.date - a.date)
    const gotCards = have.map((g) => ({ card: CATALOG[cat].find((p) => p.no === g.no)!, g }))
    const rest = CATALOG[cat].filter((p) => !have.some((g) => g.no === p.no))
    return { gotCards, rest }
  }, [got, cat])
  const back = () => (loc.key !== 'default' ? nav(-1) : nav('/'))
  const isNew = (c: PropCat, no: string) => !hasSeen(`prop:${c}:${no}`)
  const close = () => { if (open?.got) markSeen(`prop:${open.cat}:${open.card.no}`); setOpen(null); bump((x) => x + 1) }

  return (
    <>
      <div className={s.page}>
        <div className={s.mist} /><div className={s.fade} />
        <span className={s.star} style={{ left: 306, top: 30 }}><StarIcon size={10} /></span>
        <span className={s.star} style={{ right: 26, top: 60 }}><StarIcon size={6} /></span>
        <span className={s.star} style={{ left: 52, top: 62 }}><StarIcon size={7} /></span>
        <div className={s.top}>
          <button className={s.back} onClick={back} aria-label="返回"><BackIcon width={24} height={24} /></button>
          <h1>我的道具箱</h1>
        </div>
        <div className={s.sum}>
          <div className={s.tx}>
            <span className={s.lb}>{info.label}道具收集</span>
            <div className={s.num}><b style={{ color: info.deep }}>{n}</b><span>/ {total} 張</span></div>
            <div className={s.bar} style={{ background: info.soft }}><i style={{ width: `${(n / total) * 100}%`, background: info.main }} /></div>
            <span className={s.hint}>{n >= total ? '已集滿全部道具卡' : `再${cat === 'med' ? '拜訪' : '參訪'} 1 ${info.unit}，解鎖下一張`}</span>
          </div>
          <img className={s.head} src={info.head} alt="" />
        </div>
        <div className={s.tabs} role="tablist">
          {CATS.map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? s.on : ''} style={cat === c ? { background: CAT_INFO[c].deep } : undefined} onClick={() => setCat(c)}>
              {CAT_INFO[c].label} {mine(c).length}/{CATALOG[c].length}
            </button>
          ))}
        </div>
        <div className={s.grid}>
          {ordered.gotCards.map(({ card, g }) => (
            <button key={card.no} className={`${s.card} ${s.got}`} onClick={() => setOpen({ cat, card, got: true })} aria-label={`${card.name}，${g.from}`}>
              <span className={s.pic} style={{ background: info.soft }}><img src={card.img} alt="" /></span>
              <span className={s.no} style={{ color: info.deep }}>NO.{card.no}</span>
              <span className={s.nm}>{card.name}</span>
              <span className={s.sub}>{g.from}</span>
              {isNew(cat, card.no) && <span className={s.new}>NEW</span>}
            </button>
          ))}
          {ordered.rest.map((card) => (
            <button key={card.no} className={`${s.card} ${s.lock}`} style={{ background: info.soft, borderColor: info.main }} onClick={() => setOpen({ cat, card, got: false })} aria-label={`NO.${card.no} 尚未獲得`}>
              <span className={s.pic}><img src={card.img} alt="" /></span>
              <span className={s.no} style={{ color: info.deep }}>NO.{card.no}</span>
              <span className={s.nm} style={{ color: info.deep }}>尚未獲得</span>
              <span className={s.sub}>{info.lockHint}</span>
            </button>
          ))}
        </div>
      </div>
      <BottomNav />
      {open && createPortal(
        <div className={m.backdrop} onClick={close}>
          {open.got ? <Detail cat={open.cat} card={open.card} /> : <Locked cat={open.cat} card={open.card} onClose={close} onGo={(to) => nav(to)} />}
        </div>,
        host(),
      )}
    </>
  )
}

function Detail({ cat, card }: { cat: PropCat; card: PropCard }) {
  const i = CAT_INFO[cat]
  return (
    <div className={s.detail} style={{ borderColor: i.main }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={card.name}>
      <div className={s.art} style={{ background: i.soft }}>
        <img src={card.img} alt="" />
        <span className={s.badge}>NO.{card.no}</span>
        <span className={s.sp} style={{ right: 20, top: 16 }}><StarIcon size={14} color="#fff" /></span>
        <span className={s.sp} style={{ right: 56, top: 40 }}><StarIcon size={8} color="#fff" /></span>
        <span className={s.sp} style={{ left: 20, bottom: 28 }}><StarIcon size={10} color="#fff" /></span>
      </div>
      <div className={s.nameRow}><h3>{card.name}</h3><span style={{ background: i.soft, color: i.deep }}>{card.tag}</span></div>
      {(cat === 'rite'
        ? [['它是什麼？', card.what], ['什麼時候準備？', card.when], ['怎麼準備？', card.how ?? ''], ['大概多少錢？', card.price]]
        : [['它是什麼？', card.what], ['什麼時候用？', card.when], ['大概多少錢？', card.price]]).map(([t, x]) => (
        <div key={t}><h5 style={{ color: i.deep }}><i />{t}</h5><p>{x}</p></div>
      ))}
    </div>
  )
}

function Locked({ cat, card, onClose, onGo }: { cat: PropCat; card: PropCard; onClose: () => void; onGo: (to: string) => void }) {
  const i = CAT_INFO[cat]
  return (
    <div className={s.tip} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="尚未獲得">
      <img src={card.img} alt="" />
      <h4>這張道具卡還沒獲得</h4>
      <p>{i.goto ? `${i.lockHint.replace('取得', '')}並完成紀錄後，就能獲得 NO.${card.no} 道具卡。` : `${i.lockHint}的功能還在準備中，開放後完成紀錄就能獲得這張卡。`}</p>
      <div className={s.btns}>
        <button className={s.ghost} onClick={onClose}>知道了</button>
        {i.goto && <button style={{ background: i.deep, color: '#fff' }} onClick={() => { onClose(); onGo(i.goto!) }}>{i.gotoLabel}</button>}
      </div>
    </div>
  )
}
