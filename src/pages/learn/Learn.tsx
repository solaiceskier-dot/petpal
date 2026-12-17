import { useRef, useState, type ReactNode } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CATS, HELP, KNOWLEDGE, RESOURCES, RES_CATS, RES_DESC, STORIES, catOf, type CatId, type Resource, type Story } from './data'
import { useSaved, type ThemeId } from '../../data/game'
import { useSeen } from '../../state/progress'
import { HelpIcon } from '../../components/Icons'
import TopBar from '../../components/TopBar'
import BottomNav from '../../components/BottomNav'
import Modal from '../../components/Modal'
import s from './learn.module.css'

const Shell = ({ title, children, onBack, help }: { title: string; children: ReactNode; onBack?: () => void; help?: () => void }) => (
  <div className="scroll" style={{ background: 'var(--bg)', ['--primary' as string]: '#f4b880', ['--accent' as string]: '#f4b880', ['--accent-soft' as string]: '#fcefe2' }}>
    <TopBar title="學習" onBack={onBack} />
    {title && <div className={s.pageTitle}><h2>{title}</h2>{help && <button onClick={help} aria-label="說明"><HelpIcon width={20} height={20} /></button>}</div>}
    {children}
    <BottomNav />
  </div>
)
const Mark = ({ on, onClick }: { on: boolean; onClick: () => void }) => (
  <button className={s.mark} onClick={(e) => { e.stopPropagation(); onClick() }} aria-label={on ? '取消收藏' : '收藏'}>
    <svg width="20" height="22" viewBox="0 0 20 22" fill={on ? '#111' : 'none'} stroke="#111" strokeWidth="2" strokeLinejoin="round"><path d="M3 2h14v18l-7-5-7 5z" /></svg>
  </button>
)
const Thumb = ({ emoji, bg, size = 62 }: { emoji: string; bg: string; size?: number }) => <span className={s.thumb} style={{ width: size, height: size, background: bg, fontSize: size * 0.5 }}>{emoji}</span>
const Tag = ({ text, color }: { text: string; color: string }) => <span className={s.tag} style={{ background: color }}>{text}</span>
const Chips = ({ items, value, onPick }: { items: { id: string; label: string }[]; value: string; onPick: (id: string) => void }) => (
  <div className={s.chips}>{items.map((c) => <button key={c.id} className={value === c.id ? s.chipOn : ''} onClick={() => onPick(c.id)}>{c.label}</button>)}</div>
)

// ─────────── 03-1 學習主頁 ───────────
type Block = 'knowledge' | 'stories' | 'resources'
const THEME_OF_RES: Record<string, ThemeId> = { 醫療與安養: 'forest', 安寧與到府: 'harbor', 長照與復健: 'valley', 輔具支援: 'valley', 心理支持: 'hollow' }
const BLOCK_NAME: Record<Block, string> = { knowledge: '專業知識', stories: '經驗分享', resources: '外部資源' }

export function LearnHome() {
  const nav = useNavigate()
  const { saved } = useSaved()
  const [pop, setPop] = useState<Block | null>(null)
  const [seenK, markK] = useSeen('learn:tip:knowledge')
  const [seenS, markS] = useSeen('learn:tip:stories')
  const [seenR, markR] = useSeen('learn:tip:resources')
  const seen = { knowledge: seenK, stories: seenS, resources: seenR }
  const mark = { knowledge: markK, stories: markS, resources: markR }
  /** 第一次碰到該區塊 → 先跳說明（手機沒有 hover，改成第一次點到時）；之後直接前往 */
  const pending = useRef<(() => void) | null>(null)
  const touch = (b: Block, go: () => void) => { if (!seen[b]) { mark[b](); pending.current = go; setPop(b) } else go() }
  /** 關閉說明視窗後，接著做使用者原本要做的動作 */
  const closePop = () => { setPop(null); const go = pending.current; pending.current = null; go?.() }
  const count = Object.keys(saved).length

  const header = (b: Block, to: string) => (
    <div className={s.blockHead} onPointerEnter={(e) => { if (e.pointerType === 'mouse' && !seen[b]) { mark[b](); setPop(b) } }}>
      <h3>{BLOCK_NAME[b]}<button onClick={() => setPop(b)} aria-label={`${BLOCK_NAME[b]}說明`}><HelpIcon width={20} height={20} /></button></h3>
      <button className={s.all} onClick={() => touch(b, () => nav(to))}>查看全部 &gt;</button>
    </div>
  )
  return (
    <Shell title="">
      <div className={s.home}>
        <button className={s.saved} onClick={() => nav('/learn/saved')}>
          <span className={s.bm}><svg width="20" height="22" viewBox="0 0 20 22" fill="none" stroke="#111" strokeWidth="2" strokeLinejoin="round"><path d="M3 2h14v18l-7-5-7 5z" /></svg></span>
          <span><b>我的收藏</b><small>共 {count} 篇</small></span><em>›</em>
        </button>

        {header('knowledge', '/learn/knowledge')}
        <div className={s.cards2}>
          {CATS.map((c) => (
            <button key={c.id} className={s.kcard} onClick={() => touch('knowledge', () => nav(`/learn/knowledge?cat=${c.id}`))}>
              <Tag text={c.name} color={c.color} /><b>{c.title}</b><small>{c.desc}</small>
            </button>
          ))}
        </div>

        {header('stories', '/learn/stories')}
        <div className={s.carousel}>
          {STORIES.slice(0, 3).map((st) => <StoryCard key={st.id} st={st} onOpen={() => touch('stories', () => nav(`/learn/stories/${st.id}`))} compact />)}
        </div>

        {header('resources', '/learn/resources')}
        <div className={s.resList}>
          {RES_CATS.map((c) => (
            <button key={c} onClick={() => touch('resources', () => nav(`/learn/resources?cat=${encodeURIComponent(c)}`))}><span><b>{c}</b><small>{RES_DESC[c]}</small></span><em>›</em></button>
          ))}
        </div>
      </div>
      {pop && <Modal onClose={closePop} width={344}><p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: '26px' }}>{HELP[pop]}</p></Modal>}
    </Shell>
  )
}

// ─────────── 04-1 我的收藏 ───────────
export function SavedPage() {
  const nav = useNavigate()
  const { saved, toggle } = useSaved()
  const [f, setF] = useState('all')
  const k = KNOWLEDGE.filter((x) => saved[x.id]), st = STORIES.filter((x) => saved[x.id]), r = RESOURCES.filter((x) => saved[x.id])
  const n = k.length + st.length + r.length
  const groups = [
    { id: 'k', name: '專業知識', list: k.map((x) => ({ id: x.id, tag: `${catOf(x.cat).name}・${x.sub}`, title: x.title, to: `/learn/knowledge/${x.id}`, emoji: '📖', bg: '#e8dcc9' })) },
    { id: 's', name: '經驗分享', list: st.map((x) => ({ id: x.id, tag: catOf(x.cat).name, title: x.title, to: `/learn/stories/${x.id}`, emoji: x.emoji, bg: x.bg })) },
    { id: 'r', name: '外部資源', list: r.map((x) => ({ id: x.id, tag: x.cat, title: x.title, to: `/learn/resources/${x.id}`, emoji: x.emoji, bg: '#e6e6e6' })) },
  ]
  return (
    <Shell title="我的收藏">
      <div className={s.savedPage}>
        <Chips value={f} onPick={setF} items={[{ id: 'all', label: `全部 ${n}` }, ...groups.map((g) => ({ id: g.id, label: `${g.name} ${g.list.length}` }))]} />
        {n === 0 && <p className={s.empty}>還沒有收藏的內容。</p>}
        {groups.filter((g) => g.list.length && (f === 'all' || f === g.id)).map((g) => (
          <section key={g.id}>
            <h3 className={s.gh}>{g.name}<small>{g.list.length} 篇</small></h3>
            <div className={s.gl}>
              {g.list.map((it) => (
                <div key={it.id} className={s.gi} onClick={() => nav(it.to)}>
                  <Thumb emoji={it.emoji} bg={it.bg} size={64} />
                  <div><small>{it.tag}</small><b>{it.title}</b><small>收藏於 {saved[it.id]}</small></div>
                  <Mark on onClick={() => toggle(it.id)} />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Shell>
  )
}

// ─────────── 05-1 專業知識總覽 ───────────
export function KnowledgeList() {
  const nav = useNavigate()
  const [sp, setSp] = useSearchParams()
  const { has, toggle } = useSaved()
  const [help, setHelp] = useState(false)
  const cat = catOf((sp.get('cat') as CatId) ?? 'body')
  const [sub, setSub] = useState('all')
  const list = KNOWLEDGE.filter((k) => k.cat === cat.id && (sub === 'all' || k.sub === sub))
  return (
    <Shell title="專業知識" help={() => setHelp(true)}>
      <div className={s.listPage}>
        <div className={s.ctabs}>
          {CATS.map((c) => <button key={c.id} className={c.id === cat.id ? s.ctOn : ''} onClick={() => { setSp({ cat: c.id }); setSub('all') }}>{c.name}<i style={{ background: c.id === cat.id ? c.color : '#e0e0e0' }} /></button>)}
        </div>
        <div className={s.banner} style={{ background: cat.soft }}><b>{cat.title}</b><span>{cat.banner}</span></div>
        <Chips value={sub} onPick={setSub} items={[{ id: 'all', label: '全部' }, ...cat.sub.map((x) => ({ id: x, label: x }))]} />
        <p className={s.total}>共 {list.length} 篇</p>
        {list.map((k) => (
          <article key={k.id} className={s.kart} onClick={() => nav(`/learn/knowledge/${k.id}`)}>
            <div className={s.krow}><Tag text={k.sub} color={cat.color} /><Mark on={has(k.id)} onClick={() => toggle(k.id)} /></div>
            <h3>{k.title}</h3>
            <h6>常見徵兆</h6><p>{k.signs}</p>
            <div className={s.learn} style={{ background: cat.soft }}><h6>讀完你會知道</h6><ul>{k.learn.map((l) => <li key={l}>{l}</li>)}</ul></div>
            <small className={s.src}>{k.source}</small>
          </article>
        ))}
        {list.length === 0 && <p className={s.empty}>這個分類還沒有文章。</p>}
      </div>
      {help && <Modal onClose={() => setHelp(false)} width={344}><p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: '26px' }}>{HELP.knowledge}</p></Modal>}
    </Shell>
  )
}

// ─────────── 05-2 專業知識文章（其他文章沿用同一版型作為 placeholder） ───────────
export function KnowledgeArticle() {
  const { id } = useParams()
  const nav = useNavigate()
  const { has, toggle } = useSaved()
  const a = KNOWLEDGE.find((k) => k.id === id) ?? KNOWLEDGE[1]
  const cat = catOf(a.cat)
  return (
    <Shell title="專業知識" onBack={() => nav(-1)}>
      <div className={s.art}>
        <div className={s.crumb}><Tag text={cat.name} color={cat.color} /><span>›</span><Tag text={a.sub} color={cat.color} /><span style={{ flex: 1 }} /><Mark on={has(a.id)} onClick={() => toggle(a.id)} /></div>
        <h1>{a.title}</h1>
        <p className={s.srcline}>重點整理自 健康醫療網（NOWnews）〈每走一步都好痛！犬貓3大關節疾病如何照顧？〉2023.12.12｜受訪：寵樂動物醫院 張軒祐獸醫師｜<u>閱讀原文</u> ↗</p>
        <div className={s.hero} style={{ background: '#d8c3a4' }}>🐕</div>
        <div className={s.summary} style={{ background: cat.soft }}><small>關鍵摘要</small><p>毛孩不想動、不想爬樓梯，可能不只是「老了」，而是關節在痛。發現變化就帶去檢查，在家先做好防滑。</p></div>
        <h6>你的毛孩有這些狀況嗎？</h6>
        <div className={s.pills}>{a.signs.split('・').map((x) => <span key={x}>{x}</span>)}</div>
        <hr />
        <h2>常見的 3 種關節問題</h2>
        <ol className={s.nums}>
          <li><i style={{ background: cat.color }}>1</i><div><b>先天性關節問題</b><p>例如髖關節發育不良，大型犬（拉布拉多、黃金獵犬、德國狼犬）較常見；小型犬如貴賓常見膝蓋骨移位；貓咪可能因軟骨發育異常，走路呈外八字。</p></div></li>
          <li><i style={{ background: cat.color }}>2</i><div><b>後天創傷</b><p>拋接、奔跑跳躍等激烈活動，或從高處摔落，都可能讓關節受傷，體重較重的毛孩風險更高。</p></div></li>
          <li><i style={{ background: cat.color }}>3</i><div><b>退化性關節炎</b><p>隨年齡出現，常見於肩、肘、膝、髖關節，可能讓毛孩走路困難，並連帶造成肌肉萎縮。</p></div></li>
        </ol>
        <hr />
        <h2>在家可以這樣做</h2>
        <div className={s.dos}>
          {[['01', '防滑', '在內墊貼防滑足貼；大理石、拋光石英磚太滑，牠很難站穩。'], ['02', '加一座小樓梯', '床邊、沙發旁放小樓梯，避免牠從高處直接跳下來。'], ['03', '溫和地動一動', '以散步為主；運動前，先散步熱身、伸展肌肉。'], ['04', '蹲下來說話', '小型犬常用後腳站立靠近人，蹲下平視就能減少這個動作。']].map(([n, t, d]) => (
            <div key={n}><em>{n}</em><b>{t}</b><p>{d}</p></div>
          ))}
        </div>
        <div className={s.imgs}><span>防滑足貼</span><span>床邊小樓梯</span></div>
        <div className={s.vet} style={{ background: cat.soft }}>
          <div className={s.vhead}><i style={{ background: cat.color }} /><div><b>獸醫師補充</b><small>張軒祐獸醫師・寵樂動物醫院</small></div></div>
          <blockquote style={{ borderColor: cat.color }}>毛孩關節痛時說不出口，常常只表現在不想動、不想爬樓梯。發現這些變化，就是帶牠去檢查的好時機。</blockquote>
          <small>看診時可以這樣問</small>
          {['牠走路變慢，是關節痛還是單純體力變差？', '需要拍 X 光確認是哪一個關節嗎？', '在家可以做哪些不增加關節負擔的活動？'].map((q) => <div key={q} className={s.q}>{q}</div>)}
        </div>
        <button className={s.related} onClick={() => nav('/learn/stories/s-3')}><div><small>相關內容</small><b>經驗分享・日常照護</b><span>一口一口餵、牠幫我翻身</span></div><em>›</em></button>
      </div>
    </Shell>
  )
}

// ─────────── 06-1 經驗分享總覽 ───────────
function StoryCard({ st, onOpen, compact }: { st: Story; onOpen: () => void; compact?: boolean }) {
  const { has, toggle } = useSaved()
  const c = catOf(st.cat)
  return (
    <article className={`${s.story} ${compact ? s.compactCard : ''}`} onClick={onOpen}>
      <div className={s.sTop}>
        <Thumb emoji={st.emoji} bg={st.bg} size={112} />
        <div className={s.sInfo}>
          <div className={s.krow}><Tag text={c.name} color={c.color} /><Mark on={has(st.id)} onClick={() => toggle(st.id)} /></div>
          <h3>{st.title}</h3><small>{st.meta}</small>
          <p><b>每月費用</b> <span>{st.fee}</span></p>
        </div>
      </div>
      <div className={s.fit}><b>適合：</b>{st.fit}</div>
      <small className={s.byline}>{st.author}・{st.photos} 張照片・{st.mins} 分鐘</small>
    </article>
  )
}
export function StoriesList() {
  const nav = useNavigate()
  const [help, setHelp] = useState(false)
  const [cat, setCat] = useState('all')
  const list = STORIES.filter((x) => cat === 'all' || x.cat === cat)
  return (
    <Shell title="經驗分享" help={() => setHelp(true)}>
      <div className={s.listPage}>
        <Chips value={cat} onPick={setCat} items={[{ id: 'all', label: '全部' }, ...CATS.map((c) => ({ id: c.id, label: c.name }))]} />
        <p className={s.total}>共 {list.length} 篇</p>
        {list.map((st) => <StoryCard key={st.id} st={st} onOpen={() => nav(`/learn/stories/${st.id}`)} />)}
        {list.length === 0 && <p className={s.empty}>這個分類還沒有文章。</p>}
      </div>
      {help && <Modal onClose={() => setHelp(false)} width={344}><p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: '26px' }}>{HELP.stories}</p></Modal>}
    </Shell>
  )
}

// ─────────── 06-2 經驗分享文章（placeholder 版型） ───────────
export function StoryArticle() {
  const { id } = useParams()
  const nav = useNavigate()
  const { has, toggle } = useSaved()
  const st = STORIES.find((x) => x.id === id) ?? STORIES[0]
  const c = catOf(st.cat)
  return (
    <Shell title="經驗分享" onBack={() => nav(-1)}>
      <div className={s.art}>
        <div className={s.crumb}><Tag text={c.name} color={c.color} /><span style={{ flex: 1 }} /><Mark on={has(st.id)} onClick={() => toggle(st.id)} /></div>
        <h1>{st.title}</h1>
        <div className={s.by}><i style={{ background: c.color }} /><div><b>{st.author}｜啪搭的媽媽</b><small>新竹・閱讀時長約 {st.mins} 分鐘・{st.photos} 張照片</small></div></div>
        <div className={s.hero} style={{ background: st.bg }}>{st.emoji}<em>1/{st.photos}</em></div>
        <div className={s.profile}>
          <b>毛孩檔案</b>
          <dl><dt>毛孩</dt><dd>啪搭・狗・16 歲</dd><dt>狀況</dt><dd>六年前生了一場難以治療的病</dd><dt>照護方式</dt><dd>入住台南的老狗長照中心</dd><dt>飼主</dt><dd>{st.author}，住在新竹，搭高鐵南下探望</dd></dl>
          <div className={s.fee}><small>每月照護費用</small><b>{st.fee}</b></div>
        </div>
        <div className={s.summary} style={{ background: c.soft }}><b>這篇適合你，如果…</b><p>{st.fit}。</p></div>
        <h2>30 秒看懂這篇</h2>
        <h6>為什麼選長照？</h6><p>啪搭的病很難治療，需要的照護已經不是我一個人在家顧得來的。</p>
        <h6>長照中心做了什麼？</h6><p>自製輔具帶牠散步、保暖軟墊、特製熟食，也會留意細微的變化。</p>
        <h6>值得嗎？</h6><p>費用不便宜，但我覺得讓牠得到專業照護，是值得的。</p>
        <hr />
        <small>我的故事</small>
        <h2>那一年，我顧不來了</h2>
        <p>六年前，啪搭生了一場很難治療的病。牠需要的照護，已經不是我一個人在家顧得來的。我找到台南一間專門照顧老狗的長照中心，決定把牠交給他們。</p>
        <div className={s.imgs}><span>剛入住時的啪搭</span><span>長照中心的環境</span></div>
        <h2>長照中心裡，牠的每一天</h2>
        <p>負責人姜先生原本是工程師。他自己的老狗曾需要人照顧，上班時顧不來、又找不到願意幫忙的寵物旅館，才開了這間專門照顧老狗的店。在這裡，我看到他們為老狗做的事：</p>
        <ol className={s.nums}>{['自己設計輔具，讓走不動的狗也能出門散步', '自製保溫設備和保暖軟墊', '準備適合老狗吃的特製熟食', '留意細微的變化，因為老狗的問題常拖了好幾週才被發現'].map((t, i) => <li key={t}><i style={{ background: c.color }}>{i + 1}</i><div><p>{t}</p></div></li>)}</ol>
        <blockquote className={s.quote} style={{ borderColor: c.color }}>「狗狗跟孩子一樣，就是牠也很需要被專業的照護」<small>— {st.author}</small></blockquote>
        <h2>搭高鐵去看牠</h2>
        <p>這天，我從新竹搭高鐵到台南，只為了和啪搭拍拍照、待在一起。牠今年 16 歲了。</p>
        {st.cat === 'care' && <button className={s.goBtn} onClick={() => nav('/forest/care')}>前往長照規劃</button>}
        <p className={s.srcline} style={{ marginTop: 18 }}>※ 此為原型版型示意，內容為 placeholder。</p>
      </div>
    </Shell>
  )
}

// ─────────── 07-1 外部資源總覽 ───────────
export function ResourcesList() {
  const nav = useNavigate()
  const [sp] = useSearchParams()
  const { has, toggle } = useSaved()
  const [help, setHelp] = useState(false)
  const [cat, setCat] = useState(sp.get('cat') ?? 'all')
  const list = RESOURCES.filter((r) => cat === 'all' || r.cat === cat)
  return (
    <Shell title="外部資源" help={() => setHelp(true)}>
      <div className={s.listPage}>
        <Chips value={cat} onPick={setCat} items={[{ id: 'all', label: '全部' }, ...RES_CATS.map((c) => ({ id: c, label: c }))]} />
        {list.map((r) => (
          <article key={r.id} className={s.res} onClick={() => nav(`/learn/resources/${r.id}`)}>
            <div className={s.krow}><Tag text={r.cat} color="#f4b880" /><Mark on={has(r.id)} onClick={() => toggle(r.id)} /></div>
            <h3>{r.title}</h3><p className={s.rdesc}>{r.desc}</p>
            <div className={s.svc}><b>服務項目</b><ul>{r.services.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <p className={s.kv}><b>費用</b>{r.fee}</p>
            <p className={s.kv}><b>適合</b>{r.fit}</p>
            <p className={s.kv2}>📍 {r.address}</p><p className={s.kv2}>📞 {r.phone}</p>
          </article>
        ))}
      </div>
      {help && <Modal onClose={() => setHelp(false)} width={344}><p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: '26px' }}>{HELP.resources}</p></Modal>}
    </Shell>
  )
}

// ─────────── 07-2 外部資源子頁面 ───────────
export function ResourceDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const { has, toggle } = useSaved()
  const r: Resource = RESOURCES.find((x) => x.id === id) ?? RESOURCES[3]
  const full = r.id === 'r-4'
  const [help, setHelp] = useState(false)
  return (
    <Shell title="外部資源" onBack={() => nav(-1)} help={() => setHelp(true)}>
      <div className={s.art}>
        <div className={s.card}>
          <div className={s.krow}><Tag text={r.cat} color="#f4b880" /><Mark on={has(r.id)} onClick={() => toggle(r.id)} /></div>
          <h1 style={{ fontSize: 16 }}>{r.title}</h1>
          <div className={s.hero} style={{ background: '#cfd9e6', height: 150, margin: '12px 0' }}>{r.emoji}</div>
          {full && <><h6>主辦單位</h6><p className={s.val}>新北市動物保護防疫處</p></>}
          <h6>地點</h6><p className={s.val}>{r.address}</p>
          <h6>{full ? '園區介紹' : '服務項目'}</h6>
          <p className={s.val}>{full ? '2026 年 7 月啟用，由中和動物之家轉型，針對高齡、慢性病與身心障礙犬貓設計，設有復健設施與戶外運動區。' : r.services.join('、')}</p>
          <h6>{full ? '活動內容' : '適合'}</h6>
          <p className={s.val}>{full ? '每月免費的動物長照復健教育課程：高齡犬身心變化、關節炎與失智照護、癱瘓犬日常照護、按摩技巧、活動設計等，民眾可帶家中老狗參加。' : r.fit}</p>
          <h6>費用</h6><p className={s.val}>{r.fee}</p>
          <h6>其他注意事項</h6><p className={s.val}>{full ? '課程日期與報名方式依新北市動保處公告為準。' : `聯絡電話：${r.phone}`}</p>
          <button className={s.goBtn} onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${r.title} ${r.address ?? ''}`)}`, '_blank', 'noopener')}>出發看看</button>
          <p className={s.hint}>導航至{r.cat === '長照與復健' ? '長照園區' : '該機構'}，解鎖更多任務。</p>
        </div>
        {full && <button className={s.outline} onClick={() => window.open('https://www.ntpc.gov.tw/', '_blank')}>查看報名資訊（新北市動保處）　↗</button>}
        <div className={s.card} style={{ marginTop: 14 }}>
          <b style={{ fontSize: 14 }}>相關內容</b>
          <button className={s.relItem} onClick={() => nav('/learn/knowledge/k-aging')}><span><small>專業知識・身體變化</small>照顧老狗必知 失智症評估與護理方法 以愉快心情共同面對</span><em>›</em></button>
          <button className={s.relItem} onClick={() => nav('/learn/stories/s-3')}><span><small>經驗分享・日常照護</small>臥床老狗的一天：一口一口餵...</span><em>›</em></button>
        </div>
      </div>
      {help && <Modal onClose={() => setHelp(false)} width={344}><p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: '26px' }}>{HELP.resources}</p></Modal>}
    </Shell>
  )
}
