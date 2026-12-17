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

type Tab = 'plan' | 'mind'
const GROUP: Record<Tab, PropCat[]> = { plan: ['med', 'care', 'rite'], mind: ['mind'] }
const TAB_INFO: Record<Tab, { label: string; deep: string; soft: string; main: string; head: string; hint: string }> = {
  plan: { label: '規劃', deep: '#9a5424', soft: '#fcefe2', main: '#f4b880', head: CAT_INFO.med.head, hint: '拜訪醫療、長照、禮儀機構，解鎖下一張' },
  mind: { label: '心靈', deep: CAT_INFO.mind.deep, soft: CAT_INFO.mind.soft, main: CAT_INFO.mind.main, head: CAT_INFO.mind.head, hint: '到喜歡的地點、記錄回憶與喘息，解鎖下一張' },
}
type Entry = { cat: PropCat; card: PropCard; from?: string }

/** 我的道具箱：分成「規劃」（醫療／長照／禮儀，以顏色區分）與「心靈」兩類。未獲得顯示取得方式，已獲得顯示詳細 */
export default function Props() {
  const nav = useNavigate()
  const loc = useLocation()
  const [tab, setTab] = useState<Tab>('plan')
  const [open, setOpen] = useState<{ cat: PropCat; card: PropCard; got: boolean } | null>(null)
  const [, bump] = useState(0)
  const got = useMemo(() => loadGot(), [])
  const info = TAB_INFO[tab]
  const cats = GROUP[tab]
  const mine = (t: Tab) => got.filter((g) => GROUP[t].includes(g.cat) && CATALOG[g.cat].some((p) => p.no === g.no))
  const total = cats.reduce((n, c) => n + CATALOG[c].length, 0)
  const n = mine(tab).length
  // 已獲得的依獲取日期新到舊排前面，其餘依類別與編號
  const ordered = useMemo(() => {
    const have = got.filter((g) => cats.includes(g.cat) && CATALOG[g.cat].some((p) => p.no === g.no)).sort((a, b) => b.date - a.date)
    const gotCards: Entry[] = have.map((g) => ({ cat: g.cat, card: CATALOG[g.cat].find((p) => p.no === g.no)!, from: g.from }))
    const rest: Entry[] = cats.flatMap((c) => CATALOG[c].filter((p) => !have.some((g) => g.cat === c && g.no === p.no)).map((card) => ({ cat: c, card })))
    return { gotCards, rest }
  }, [got, tab]) // eslint-disable-line
  const back = () => (loc.key !== 'default' ? nav(-1) : nav('/'))
  const isNew = (c: PropCat, no: string) => !hasSeen(`prop:${c}:${no}`)
  const ci = (c: PropCat) => CAT_INFO[c]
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
            <span className={s.hint}>{n >= total ? '已集滿全部道具卡' : info.hint}</span>
          </div>
          <img className={s.head} src={info.head} alt="" />
        </div>
        <div className={s.tabs} role="tablist">
          {(['plan', 'mind'] as Tab[]).map((c) => (
            <button key={c} role="tab" aria-selected={tab === c} className={tab === c ? s.on : ''} style={tab === c ? { background: TAB_INFO[c].deep } : undefined} onClick={() => setTab(c)}>
              {TAB_INFO[c].label} {mine(c).length}/{GROUP[c].reduce((x, k) => x + CATALOG[k].length, 0)}
            </button>
          ))}
        </div>
        <div className={s.grid}>
          {ordered.gotCards.map(({ cat, card, from }) => (
            <button key={`${cat}${card.no}`} className={`${s.card} ${s.got}`} style={{ borderColor: ci(cat).main }} onClick={() => setOpen({ cat, card, got: true })} aria-label={`${card.name}，${from}`}>
              <span className={s.pic} style={{ background: ci(cat).soft }}><img src={card.img} alt="" /></span>
              <span className={s.no} style={{ color: ci(cat).deep }}>NO.{card.no}</span>
              <span className={s.nm}>{card.name}</span>
              <span className={s.sub}>{from}</span>
              {isNew(cat, card.no) && <span className={s.new}>NEW</span>}
            </button>
          ))}
          {ordered.rest.map(({ cat, card }) => (
            <button key={`${cat}${card.no}`} className={`${s.card} ${s.lock}`} style={{ background: ci(cat).soft, borderColor: ci(cat).main }} onClick={() => setOpen({ cat, card, got: false })} aria-label={`${ci(cat).label} NO.${card.no} 尚未獲得`}>
              <span className={s.pic}><img src={card.img} alt="" /></span>
              <span className={s.no} style={{ color: ci(cat).deep }}>{ci(cat).label} NO.{card.no}</span>
              <span className={s.nm} style={{ color: ci(cat).deep }}>尚未獲得</span>
              <span className={s.sub}>{ci(cat).lockHint}</span>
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
      <div className={s.nameRow}><h3>{card.name}</h3>{cat !== 'mind' && <span style={{ background: i.soft, color: i.deep }}>{card.tag}</span>}</div>
      {cat === 'mind' ? <p>{card.what}</p> : (cat === 'rite'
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
      <p>{cat === 'mind' ? '到心靈天空前往喜歡的地點，或累積記錄回憶、喘息，就能獲得心靈道具卡。' : i.goto ? `${i.lockHint.replace('取得', '')}並完成紀錄後，就能獲得 NO.${card.no} 道具卡。` : `${i.lockHint}的功能還在準備中，開放後完成紀錄就能獲得這張卡。`}</p>
      <div className={s.btns}>
        <button className={s.ghost} onClick={onClose}>知道了</button>
        {i.goto && <button style={{ background: i.deep, color: '#fff' }} onClick={() => { onClose(); onGo(i.goto!) }}>{i.gotoLabel}</button>}
      </div>
    </div>
  )
}
