import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { EXP_CAP, PROP_CAP, THEMES, themeName, useBag, DISCLAIMER, type ExpCard, type PropCard, type ThemeId } from '../data/game'
import BottomNav from '../components/BottomNav'
import TopBar from '../components/TopBar'
import { host } from '../components/portal'
import usePhoneHeight from '../components/usePhoneHeight'
import { SearchIcon } from '../components/Icons'
import s from './Bag.module.css'

type Tab = 'props' | 'cards'
interface Filter { theme: ThemeId | 'all'; q: string }

function Overlay({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return createPortal(<div className={s.overlay} onClick={onClose}>{children}</div>, host())
}

export default function Bag() {
  const nav = useNavigate()
  const { cards, props } = useBag()
  const [tab, setTab] = useState<Tab>('cards')
  // 道具與經驗卡片各自記住分類與關鍵字，互不影響
  const [filters, setFilters] = useState<Record<Tab, Filter>>({ props: { theme: 'all', q: '' }, cards: { theme: 'all', q: '' } })
  const { theme, q } = filters[tab]
  const setF = (p: Partial<Filter>) => setFilters((o) => ({ ...o, [tab]: { ...o[tab], ...p } }))
  const [menu, setMenu] = useState(false)
  const trigRef = useRef<HTMLButtonElement>(null)
  const ph = usePhoneHeight()
  // 下拉選單用固定定位掛在手機框最上層：不會被捲動容器或底部導覽裁掉；下方空間不夠就改往上展開，必要時可捲動
  const [pos, setPos] = useState<{ top: number; right: number; maxH: number } | null>(null)
  useLayoutEffect(() => {
    if (!menu || !trigRef.current) { setPos(null); return }
    const r = trigRef.current.getBoundingClientRect(); const ph0 = host().getBoundingClientRect()
    const need = THEMES.length * 29 + (THEMES.length - 1) * 4 + 16, navTop = ph - 84 - 8
    const below = navTop - (r.bottom - ph0.top) - 7, above = r.top - ph0.top - 8
    const up = below < need && above > below
    const maxH = Math.max(120, Math.min(need, up ? above : below))
    setPos({ top: up ? r.top - ph0.top - maxH - 6 : r.bottom - ph0.top + 7, right: Math.min(Math.max(8, ph0.right - r.right), ph0.width - 116), maxH })
  }, [menu, ph, tab])
  const [openCard, setOpenCard] = useState<ExpCard | null>(null)
  const [openProp, setOpenProp] = useState<PropCard | null>(null)

  const match = (f: Filter, t: ThemeId, text: string) => (f.theme === 'all' || t === f.theme) && (!f.q.trim() || text.includes(f.q.trim()))
  const shownCards = useMemo(() => cards.filter((c) => match(filters.cards, c.theme, `${c.title}${c.owner}${c.tags}${c.excerpt}`)), [cards, filters.cards])
  const shownProps = useMemo(() => props.filter((p) => match(filters.props, p.theme, `${p.name}${p.category}${p.tags}`)), [props, filters.props])
  const total = tab === 'cards' ? cards.length : props.length
  const shown = tab === 'cards' ? shownCards.length : shownProps.length
  const cap = tab === 'cards' ? EXP_CAP : PROP_CAP
  const soft = tab === 'cards' ? '#efeed9' : '#fff'

  return (
    <div className="scroll" style={{ background: '#f4f4f4' }}>
      <TopBar title="我的背包" onBack={() => nav('/')} />
      <div className={s.tabs}>
        <button className={tab === 'props' ? s.on : ''} onClick={() => { setTab('props'); setMenu(false) }}>道具</button>
        <button className={tab === 'cards' ? s.on : ''} onClick={() => { setTab('cards'); setMenu(false) }}>經驗卡片</button>
      </div>
      <div className={s.filter}>
        <label className={s.search} style={{ background: soft }}>
          <SearchIcon width={18} height={18} /><input value={q} onChange={(e) => setF({ q: e.target.value })} placeholder="關鍵字搜尋:" />
        </label>
        <div className={s.catWrap}>
          <button ref={trigRef} className={s.cat} onClick={() => setMenu(true)}>{theme === 'all' ? '分類' : themeName(theme)} ⌄</button>
          {menu && pos && createPortal(
            <>
              <div className={s.shield} onClick={() => setMenu(false)} />
              <ul className={s.menu} style={{ top: pos.top, right: pos.right, maxHeight: pos.maxH }}>
                {THEMES.map((t) => (
                  <li key={t.id}><button className={theme === t.id ? s.picked : ''} onClick={() => { setF({ theme: theme === t.id ? 'all' : t.id }); setMenu(false) }}>{t.name}</button></li>
                ))}
              </ul>
            </>, host())}
        </div>
      </div>
      <p className={s.count}>({theme === 'all' && !q ? total : shown}/{cap})</p>

      <div className={s.grid}>
        {tab === 'cards' && shownCards.map((c) => (
          <button key={c.id} className={s.item} onClick={() => setOpenCard(c)}>
            <span className={s.polaroid}><img src={c.img} alt="" /></span>
            <b>{c.title}</b><small>{c.date} 收藏</small>
          </button>
        ))}
        {tab === 'props' && shownProps.map((p) => (
          <button key={p.id} className={s.item} onClick={() => setOpenProp(p)}>
            <span className={s.prop}><img src={p.img} alt="" />{p.count > 1 && <em>x{p.count}</em>}</span>
            <b>{p.name}</b><small>{p.date} 收藏</small>
          </button>
        ))}
        {shown === 0 && <p className={s.empty}>沒有符合的{tab === 'cards' ? '經驗卡片' : '道具'}</p>}
      </div>

      {openCard && (
        <Overlay onClose={() => setOpenCard(null)}>
          <div className={s.card} onClick={(e) => e.stopPropagation()}>
            <div className={s.top}><span className={s.chip}>{themeName(openCard.theme)}</span><button onClick={() => setOpenCard(null)} aria-label="關閉">✕</button></div>
            <span className={s.polaroid} style={{ width: '100%', height: 'auto', marginTop: 10 }}><img src={openCard.img} alt="" style={{ height: 190 }} /></span>
            <div className={s.author}><span /><div><b>{openCard.owner}</b><small>{openCard.petInfo}</small></div></div>
            <p className={s.tags}>{openCard.tags}</p>
            <p className={s.body}>{openCard.excerpt}</p>
            {openCard.questions?.map((x, i) => <div key={i}><h4>{x.q}</h4><p className={s.body}>{x.a}</p></div>)}
            {openCard.tip && <><h4>飼主小提醒</h4><p className={s.body}>{openCard.tip}</p></>}
            <p className={s.disc}>免責聲明：{DISCLAIMER}　取得日期：{openCard.date}</p>
          </div>
        </Overlay>
      )}
      {openProp && (
        <Overlay onClose={() => setOpenProp(null)}>
          <div className={s.card} onClick={(e) => e.stopPropagation()}>
            <div className={s.top}><span className={s.chip}>{openProp.category}</span><button onClick={() => setOpenProp(null)} aria-label="關閉">✕</button></div>
            <img className={s.propBig} src={openProp.img} alt="" />
            <p className={s.tags}>{openProp.tags}</p>
            <h4>適用情境：</h4><p className={s.body}>{openProp.fit}</p>
            <h4>器材小知識：</h4><p className={s.body}>{openProp.know}</p>
            {openProp.faq && <><h4>常見問題</h4><h5>{openProp.faq.q}</h5><p className={s.body}>{openProp.faq.a}</p></>}
            <p className={s.disc}>已收藏 {openProp.count} 個</p>
          </div>
        </Overlay>
      )}
      <BottomNav />
    </div>
  )
}
