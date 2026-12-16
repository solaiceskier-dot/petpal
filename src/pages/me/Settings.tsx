import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProfile, useSettings, type Settings as S } from '../../data/game'
import TopBar from '../../components/TopBar'
import Toggle from '../../components/Toggle'
import Modal from '../../components/Modal'
import Toast from '../../components/Toast'
import Loading from '../../components/Loading'
import DangerConfirm from '../../components/DangerConfirm'
import BottomNav from '../../components/BottomNav'
import { HeartFrameIcon, HelpCircleIcon, LockIcon, UserIcon, UsersIcon } from '../../components/IconsV2'
import { Choice, Row } from './ui'
import s from './me.module.css'

function Page({ title, children, toast, setToast }: { title: string; children: ReactNode; toast: string; setToast: (t: string) => void }) {
  return (
    <div className={s.page}>
      <TopBar title={title} />
      <div className={s.inner}>{children}</div>
      {toast && <Toast text={toast} onDone={() => setToast('')} />}
      <BottomNav />
    </div>
  )
}
function usePage() { const [toast, setToast] = useState(''); return { toast, setToast } }
const Sw = ({ title, sub, on, onChange }: { title: string; sub?: string; on: boolean; onChange: (v: boolean) => void }) => <Row title={title} sub={sub} right={<Toggle on={on} onChange={onChange} label={title} />} />

export function Account() {
  const nav = useNavigate()
  const { owner, pets } = useProfile()
  const p = usePage()
  return (
    <Page title="帳號與照護夥伴" {...p}>
      <div className={s.card}>
        <Row tile={s.t1} icon={<UsersIcon />} title="飼主資料" sub="稱呼、所在地區與照片" value={owner.nick} onClick={() => nav('/me/owner')} />
        <Row tile={s.t7} icon={<UserIcon />} title="我的毛孩" sub={pets.map((x) => x.name).join('、')} value={`${pets.length} 隻`} onClick={() => nav('/me')} />
        <Row tile={s.t4} icon={<UsersIcon />} title="照護夥伴" sub="可一起查看照護紀錄" value={`${owner.carers.length} 位`} onClick={() => nav('/me/owner')} />
        <Row tile={s.t6} icon={<LockIcon />} title="登入方式" value="Apple ID" onClick={() => p.setToast('尚未開放')} />
      </div>
      <p className={s.note}>照護夥伴可以和你一起查看{pets[0]?.name ?? '毛孩'}的照護紀錄、接收用藥提醒。</p>
      <button className={s.logout} onClick={() => p.setToast('尚未開放')}>登出</button>
    </Page>
  )
}

export function Notify() {
  const [st, set] = useSettings()
  const [pick, setPick] = useState<'range' | 'freq' | 'quiet' | null>(null)
  const p = usePage()
  const { pets } = useProfile()
  const med = pets[0]?.meds[0]
  const sw = (k: 'vibrate' | 'walk' | 'med') => ({ on: st[k], onChange: (v: boolean) => set({ [k]: v } as Partial<S>) })
  return (
    <Page title="提醒與通知" {...p}>
      <div className={s.card}>
        <h2>散步時</h2>
        <Row title="解鎖感應範圍" sub="靠近回憶點多遠時解鎖" value={st.range} onClick={() => setPick('range')} />
        <Sw title="接近時震動提示" sub="走近回憶點時輕輕震動" {...sw('vibrate')} />
      </div>
      <div className={s.card}>
        <h2>照護提醒</h2>
        <Sw title="散步休息提醒" sub="散步 10 分鐘後提醒休息一下" {...sw('walk')} />
        <Sw title="用藥提醒" sub={med ? `${med.name}・${med.freq.replace('・', ' ')}` : '尚未設定用藥'} {...sw('med')} />
      </div>
      <div className={s.card}>
        <h2>回憶與安靜時段</h2>
        <Row title="回憶點推播" sub={st.memoryFreq} onClick={() => setPick('freq')} />
        <Row title="安靜時段" sub={st.quietHours} onClick={() => setPick('quiet')} />
      </div>
      {pick === 'range' && <Choice title="解鎖感應範圍" options={['5 m', '10 m', '15 m（標準）', '30 m']} value={st.range} onPick={(v) => set({ range: v })} onClose={() => setPick(null)} />}
      {pick === 'freq' && <Choice title="回憶點推播" options={['每日最多 1 次', '每日最多 3 次', '關閉']} value={st.memoryFreq} onPick={(v) => set({ memoryFreq: v })} onClose={() => setPick(null)} />}
      {pick === 'quiet' && <Choice title="安靜時段" options={['22:00–08:00 不打擾', '23:00–07:00 不打擾', '不設定']} value={st.quietHours} onPick={(v) => set({ quietHours: v })} onClose={() => setPick(null)} />}
    </Page>
  )
}

export function Display() {
  const [st, set] = useSettings()
  const [pick, setPick] = useState(false)
  const p = usePage()
  const { pets } = useProfile()
  const n = pets[0]?.name ?? '毛孩'
  return (
    <Page title="閱讀與顯示" {...p}>
      <div className={s.card}>
        <Row title="加大字體" sub="讓文字更容易閱讀" right={<Toggle on={st.bigFont} onChange={(v) => set({ bigFont: v })} label="加大字體" />} />
        <Row title="深色模式" sub="夜晚使用更舒適" right={<Toggle on={st.dark} onChange={(v) => set({ dark: v })} label="深色模式" />} />
        <Row title="語言" value={st.lang} onClick={() => setPick(true)} />
      </div>
      <div className={`${s.preview} ${st.dark ? s.dark : ''} ${st.bigFont ? s.bigFont : ''}`}>
        <b>預覽</b>
        <p>今天和{n}散步了 10 分鐘，牠在公園的老位置停下來聞了很久。</p>
        <small>調整後的字體大小會套用到整個 App。</small>
      </div>
      {pick && <Choice title="語言" options={['繁體中文', 'English']} value={st.lang} onPick={(v) => set({ lang: v })} onClose={() => setPick(false)} />}
    </Page>
  )
}

export function Privacy() {
  const [st, set] = useSettings()
  const [pick, setPick] = useState<'permLoc' | 'permCam' | 'permNotif' | null>(null)
  const [del, setDel] = useState(false)
  const [busy, setBusy] = useState(false)
  const p = usePage()
  const { pets, owner } = useProfile()
  const n = pets[0]?.name ?? '毛孩'
  const download = () => { setBusy(true); setTimeout(() => { setBusy(false); p.setToast('已準備好下載（示意）') }, 1600) }
  const PERM = { permLoc: '位置', permCam: '相機與相簿', permNotif: '通知' } as const
  return (
    <Page title="隱私設定" {...p}>
      <div className={`${s.banner} ${s.bnGreen}`}>
        <span className={s.box}><LockIcon /></span>
        <div><b>{n}的資料，由你決定誰能看</b><small>分享對象與權限，隨時都能調整。</small></div>
      </div>
      <div className={s.card}>
        <h2>資料分享</h2>
        <Row title="與照護夥伴分享照護紀錄" sub={`${owner.carers[0] ?? '照護夥伴'}可查看用藥與近況`} right={<Toggle on={st.shareCare} onChange={(v) => set({ shareCare: v })} label="與照護夥伴分享照護紀錄" />} />
        <Row title="分享匿名使用資料" sub="協助我們把 App 做得更好" right={<Toggle on={st.shareAnon} onChange={(v) => set({ shareAnon: v })} label="分享匿名使用資料" />} />
      </div>
      <div className={s.card}>
        <h2>裝置權限</h2>
        <Row title="位置" sub="散步時解鎖回憶點・使用 App 時" value={st.permLoc} onClick={() => setPick('permLoc')} />
        <Row title="相機與相簿" sub={`記錄${n}的近況`} value={st.permCam} onClick={() => setPick('permCam')} />
        <Row title="通知" sub="用藥與散步提醒" value={st.permNotif} onClick={() => setPick('permNotif')} />
      </div>
      <div className={s.card}>
        <Row title="下載我的資料" sub="照護紀錄與回憶的完整副本" onClick={download} />
        <Row title="刪除帳號" sub="刪除後無法復原" danger onClick={() => setDel(true)} />
      </div>
      {pick && <Choice title={PERM[pick]} options={['已允許', '僅使用 App 時', '不允許']} value={st[pick]} onPick={(v) => set({ [pick]: v } as Partial<S>)} onClose={() => setPick(null)} />}
      {del && <DangerConfirm title="要刪除帳號嗎？" body="刪除後，所有照護紀錄與回憶將無法復原。（此原型不會真的刪除資料。）" yesLabel="刪除" onNo={() => setDel(false)} onYes={() => { setDel(false); p.setToast('示意：此原型不會真的刪除帳號') }} />}
      {busy && <Loading variant="overlay" label="準備資料中•••" />}
    </Page>
  )
}

export function MemorySave() {
  const [st, set] = useSettings()
  const [pick, setPick] = useState(false)
  const [bk, setBk] = useState(false)
  const [busy, setBusy] = useState(false)
  const p = usePage()
  const { pets } = useProfile()
  const n = pets[0]?.name ?? '毛孩'
  const work = (msg: string, mark = false) => { setBk(false); setBusy(true); setTimeout(() => { setBusy(false); if (mark) set({ lastBackup: '剛剛' }); p.setToast(msg) }, 1600) }
  return (
    <Page title="回憶保存" {...p}>
      <div className={`${s.banner} ${s.bnLav}`}>
        <span className={s.box}><HeartFrameIcon /></span>
        <div><b>{n}的照片與回憶，都好好收著</b><small>上次備份：{st.lastBackup}</small></div>
      </div>
      <div className={s.card}>
        <Row title="匯出回憶" sub={st.exportFmt} onClick={() => setPick(true)} />
        <Row title="備份與還原" sub={`上次備份：${st.lastBackup}`} onClick={() => setBk(true)} />
      </div>
      <button className={s.big} onClick={() => work('已備份（示意）', true)}>立即備份</button>
      {pick && <Choice title="匯出格式" options={['相簿・JPEG', '文件・PDF']} value={st.exportFmt} onPick={(v) => set({ exportFmt: v })} onClose={() => setPick(false)} />}
      {bk && <Choice title="備份與還原" options={['立即備份', '還原上次備份']} value="" onPick={(v) => work(v === '立即備份' ? '已備份（示意）' : `已還原至${st.lastBackup}的備份（示意）`, v === '立即備份')} onClose={() => setBk(false)} />}
      {busy && <Loading variant="overlay" label="處理中•••" />}
    </Page>
  )
}

const DOCS: Record<string, string> = {
  常見問題: 'Q：定位一定要開嗎？\nA：只在散步解鎖回憶點時使用，不記錄移動軌跡。\n\nQ：資料存在哪裡？\nA：目前只存在這台裝置的瀏覽器中。',
  意見回饋: '謝謝你願意告訴我們想法！此原型版本尚未串接回饋信箱。',
  關於與使用條款: '毛孩小旅圖是陪伴飼主面對毛孩老化、照護與離別的 App 原型。內容僅供參考，無法取代獸醫師的診斷。',
}
export function Help() {
  const p = usePage()
  const [doc, setDoc] = useState<string | null>(null)
  const sub: Record<string, string> = { 常見問題: '照護、提醒與帳號的常見疑問', 意見回饋: '告訴我們你的想法', 關於與使用條款: '服務條款與隱私權政策' }
  return (
    <Page title="需要幫忙嗎" {...p}>
      <div className={`${s.banner} ${s.bnOrange}`}>
        <span className={s.box}><HelpCircleIcon /></span>
        <div><b>有任何問題，我們都在</b><small>照顧的路上，不必一個人摸索。</small></div>
      </div>
      <div className={s.card}>{Object.keys(DOCS).map((k) => <Row key={k} title={k} sub={sub[k]} onClick={() => setDoc(k)} />)}</div>
      {doc && <Modal onClose={() => setDoc(null)} plain><p style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: '22px' }}><b>{doc}</b>{'\n\n'}{DOCS[doc]}</p></Modal>}
    </Page>
  )
}
