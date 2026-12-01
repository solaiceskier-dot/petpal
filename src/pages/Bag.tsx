import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EXP_CAP, PROP_CAP, THEMES, themeName, useBag, DISCLAIMER, type ExpCard, type PropCard, type ThemeId } from '../data/game'
import BottomNav from '../components/BottomNav'
import TopBar from '../components/TopBar'
import { SearchIcon } from '../components/Icons'
import s from './Bag.module.css'

type Tab = 'props' | 'cards'

export default function Bag() {
  const nav = useNavigate()
  const { cards, props } = useBag()
  const [tab, setTab] = useState<Tab>('cards')
  const [theme, setTheme] = useState<ThemeId | 'all'>('all')
  const [menu, setMenu] = useState(false)
  const [q, setQ] = useState('')
  const [openCard, setOpenCard] = useState<ExpCard | null>(null)
  const [openProp, setOpenProp] = useState<PropCard | null>(null)

  const match = (t: ThemeId, text: string) => (theme === 'all' || t === theme) && (!q.trim() || text.includes(q.trim()))
  const shownCards = useMemo(() => cards.filter((c) => match(c.theme, `${c.title}${c.owner}${c.tags}${c.excerpt}`)), [cards, theme, q]) // eslint-disable-line
  const shownProps = useMemo(() => props.filter((p) => match(p.theme, `${p.name}${p.category}${p.tags}`)), [props, theme, q]) // eslint-disable-line
  const total = tab === 'cards' ? cards.length : props.length
  const cap = tab === 'cards' ? EXP_CAP : PROP_CAP
  const soft = tab === 'cards' ? '#efeed9' : '#fff'

  return (
    <div className="scroll" style={{ background: '#f4f4f4' }}>
      <TopBar title="我的背包" onBack={() => nav('/')} />
      <div className={s.tabs}>
        <button className={tab === 'props' ? s.on : ''} onClick={() => setTab('props')}>道具</button>
        <button className={tab === 'cards' ? s.on : ''} onClick={() => setTab('cards')}>經驗卡片</button>
      </div>
      <div className={s.filter}>
        <label className={s.search} style={{ background: soft }}>
          <SearchIcon width={18} height={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="關鍵字搜尋:" />
        </label>
        <div className={s.catWrap}>
          {theme === 'all' ? (
            <button className={s.cat} onClick={() => setMenu(true)}>分類 ⌄</button>
          ) : (
            <button className={s.catSel} onClick={() => setMenu(true)}>{themeName(theme)} ▾</button>
          )}
          {menu && (
            <>
              <div className={s.shield} onClick={() => setMenu(false)} />
              <ul className={s.menu}>
                {THEMES.map((t) => (
                  <li key={t.id}><button className={theme === t.id ? s.picked : ''} onClick={() => { setTheme(theme === t.id ? 'all' : t.id); setMenu(false) }}>{t.name}</button></li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
      <p className={s.count}>({theme === 'all' && !q ? total : tab === 'cards' ? shownCards.length : shownProps.length}/{cap})</p>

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
        {((tab === 'cards' && shownCards.length === 0) || (tab === 'props' && shownProps.length === 0)) && <p className={s.empty}>沒有符合的{tab === 'cards' ? '經驗卡片' : '道具'}</p>}
      </div>

      {openCard && (
        <div className={s.overlay} onClick={() => setOpenCard(null)}>
          <div className={s.card} onClick={(e) => e.stopPropagation()}>
            <button className={s.close} onClick={() => setOpenCard(null)} aria-label="關閉">✕</button>
            <span className={s.polaroid} style={{ width: '100%', height: 'auto' }}><img src={openCard.img} alt="" style={{ height: 190 }} /></span>
            <div className={s.author}><span /><div><b>{openCard.owner}</b><small>{openCard.petInfo}</small></div></div>
            <p className={s.tags}>{openCard.tags}</p>
            <p className={s.body}>{openCard.excerpt}</p>
            {openCard.questions?.map((x, i) => <div key={i}><h4>{x.q}</h4><p className={s.body}>{x.a}</p></div>)}
            {openCard.tip && <><h4>飼主小提醒</h4><p className={s.body}>{openCard.tip}</p></>}
            <p className={s.disc}>免責聲明：{DISCLAIMER}　取得日期：{openCard.date}</p>
          </div>
        </div>
      )}
      {openProp && (
        <div className={s.overlay} onClick={() => setOpenProp(null)}>
          <div className={s.card} onClick={(e) => e.stopPropagation()} style={{ paddingTop: 22 }}>
            <div className={s.top}><span className={s.chip}>{openProp.category}</span><button onClick={() => setOpenProp(null)} aria-label="關閉">✕</button></div>
            <img className={s.propBig} src={openProp.img} alt="" />
            <p className={s.tags}>{openProp.tags}</p>
            <h4>適用情境：</h4><p className={s.body}>{openProp.fit}</p>
            <h4>器材小知識：</h4><p className={s.body}>{openProp.know}</p>
            {openProp.faq && <><h4>常見問題</h4><h5>{openProp.faq.q}</h5><p className={s.body}>{openProp.faq.a}</p></>}
            <p className={s.disc}>已收藏 {openProp.count} 個</p>
          </div>
        </div>
      )}
      <BottomNav />
    </div>
  )
}
