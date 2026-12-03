import { useState, type ReactNode } from 'react'
import { useProfile, useSettings, type Settings as S } from '../../data/game'
import TopBar from '../../components/TopBar'
import Toggle from '../../components/Toggle'
import Modal from '../../components/Modal'
import Toast from '../../components/Toast'
import Loading from '../../components/Loading'
import BottomNav from '../../components/BottomNav'
import u from '../../components/ui.module.css'
import s from './me.module.css'

const Page = ({ title, children, toast, setToast }: { title: string; children: ReactNode; toast: string; setToast: (t: string) => void }) => (
  <div className={`scroll ${s.set}`}>
    <TopBar title={title} />
    <div className={s.list}>{children}</div>
    {toast && <Toast text={toast} onDone={() => setToast('')} />}
    <BottomNav />
  </div>
)
const Row = ({ label, value, onClick, sub }: { label: string; value?: string; onClick?: () => void; sub?: string }) => (
  <button className={`${s.li} ${sub ? s.tall : ''}`} onClick={onClick}><b>{label}{sub && <small className={s.sub} style={{ display: 'block' }}>{sub}</small>}</b>{value && <small>{value}</small>}<span className={s.chev}>›</span></button>
)
const Sw = ({ label, sub, on, onChange }: { label: string; sub?: string; on: boolean; onChange: (v: boolean) => void }) => (
  <div className={`${s.li} ${s.tall}`}><b style={{ fontSize: 14 }}>{label}{sub && <small style={{ display: 'block', fontSize: 8, lineHeight: '12px' }}>{sub}</small>}</b><Toggle on={on} onChange={onChange} label={label} /></div>
)

function usePage() { const [toast, setToast] = useState(''); return { toast, setToast } }
function Choice({ title, options, value, onPick, onClose }: { title: string; options: string[]; value: string; onPick: (v: string) => void; onClose: () => void }) {
  return (
    <Modal onClose={onClose} width={280} plain>
      <p style={{ margin: '-8px 0 12px', fontSize: 14, fontWeight: 700, textAlign: 'center' }}>{title}</p>
      {options.map((o) => <button key={o} className={`${u.btn} ${o === value ? '' : u.ghost}`} style={{ marginBottom: 8, height: 40, fontSize: 13 }} onClick={() => { onPick(o); onClose() }}>{o}</button>)}
    </Modal>
  )
}

export function Account() {
  const { owner, pets } = useProfile()
  const p = usePage()
  const soon = () => p.setToast('尚未開放')
  return (
    <Page title="帳號" {...p}>
      <Row label="飼主資料" value={owner.nick} onClick={soon} />
      <Row label="我的毛孩" value={`${pets.length} 隻`} onClick={soon} />
      <Row label="共同照顧者" value={`${owner.carers.length}位`} onClick={soon} />
      <Row label="登入方式" value="Apple ID" onClick={soon} />
    </Page>
  )
}

export function Notify() {
  const [st, set] = useSettings()
  const [pick, setPick] = useState(false)
  const p = usePage()
  const sw = (k: keyof S) => ({ on: st[k] as boolean, onChange: (v: boolean) => set({ [k]: v } as Partial<S>) })
  return (
    <Page title="通知與提醒" {...p}>
      <Row label="解鎖感應範圍" value={st.range} onClick={() => setPick(true)} />
      <Sw label="接近時震動提示" {...sw('vibrate')} />
      <Sw label="散步休息提醒" {...sw('walk')} />
      <Sw label="用藥提醒" {...sw('med')} />
      <Sw label="回憶點推播" sub="每日最多 1 次" {...sw('memory')} />
      <Sw label="安靜時段" sub="22:00–08:00 不打擾" {...sw('quiet')} />
      {pick && <Choice title="解鎖感應範圍" options={['5 m', '10 m', '15 m（標準）', '30 m']} value={st.range} onPick={(v) => set({ range: v })} onClose={() => setPick(false)} />}
    </Page>
  )
}

export function Display() {
  const [st, set] = useSettings()
  const [pick, setPick] = useState(false)
  const p = usePage()
  return (
    <Page title="顯示" {...p}>
      <div className={s.li}><b>加大字體</b><Toggle on={st.bigFont} onChange={(v) => { set({ bigFont: v }); p.setToast(v ? '已加大字體（示意）' : '已恢復標準字體') }} label="加大字體" /></div>
      <div className={s.li}><b>深色模式</b><Toggle on={st.dark} onChange={(v) => { set({ dark: v }); p.setToast(v ? '深色模式（示意）' : '已關閉深色模式') }} label="深色模式" /></div>
      <Row label="語言" value={st.lang} onClick={() => setPick(true)} />
      {pick && <Choice title="語言" options={['繁體中文', 'English']} value={st.lang} onPick={(v) => set({ lang: v })} onClose={() => setPick(false)} />}
    </Page>
  )
}

export function Privacy() {
  const [st, set] = useSettings()
  const p = usePage()
  const sw = (k: keyof S) => ({ on: st[k] as boolean, onChange: (v: boolean) => set({ [k]: v } as Partial<S>) })
  return (
    <Page title="隱私設定" {...p}>
      <Sw label="定位權限" sub="僅用於感應是否抵達指定範圍，不記錄移動軌跡" {...sw('loc')} />
      <Sw label="藍芽權限" sub="接近活動點時自動確認抵達" {...sw('ble')} />
      <Sw label="相機權限" sub="日常回憶任務拍照使用" {...sw('cam')} />
      <Sw label="通知權限" {...sw('notif')} />
    </Page>
  )
}

export function Support() {
  const p = usePage()
  const [doc, setDoc] = useState<string | null>(null)
  const DOCS: Record<string, string> = {
    常見問題: 'Q：定位一定要開嗎？\nA：只在任務進行時使用，用來感應是否抵達，不記錄移動軌跡。\n\nQ：資料存在哪裡？\nA：目前只存在這台裝置的瀏覽器中。',
    意見回饋: '謝謝你願意告訴我們想法！此原型版本尚未串接回饋信箱。',
    關於與使用條款: '毛孩小旅圖是陪伴飼主面對毛孩老化、照護與離別的 App 原型。內容僅供參考，無法取代獸醫師的診斷。',
  }
  return (
    <Page title="支援" {...p}>
      {Object.keys(DOCS).map((k) => <Row key={k} label={k} onClick={() => setDoc(k)} />)}
      {doc && <Modal onClose={() => setDoc(null)}><p style={{ margin: 0, whiteSpace: 'pre-wrap' }}><b>{doc}</b>{'\n\n'}{DOCS[doc]}</p></Modal>}
    </Page>
  )
}

export function DataCenter() {
  const [st, set] = useSettings()
  const [pick, setPick] = useState(false)
  const [bk, setBk] = useState(false)
  const [busy, setBusy] = useState(false)
  const work = (msg: string) => { setBk(false); setBusy(true); setTimeout(() => { setBusy(false); p.setToast(msg) }, 1600) }
  const p = usePage()
  return (
    <Page title="資料中心" {...p}>
      <Row label="匯出回憶" value={st.exportFmt} onClick={() => setPick(true)} />
      <Row label="備份與還原" value="上次：昨天" onClick={() => setBk(true)} />
      {pick && <Choice title="匯出格式" options={['相簿・JPEG', '文件・PDF']} value={st.exportFmt} onPick={(v) => set({ exportFmt: v })} onClose={() => setPick(false)} />}
      {busy && <Loading variant="overlay" label="處理中•••" />}
      {bk && (
        <Modal onClose={() => setBk(false)} width={280} plain>
          <p style={{ margin: '-8px 0 14px', fontSize: 14, fontWeight: 700, textAlign: 'center' }}>備份與還原</p>
          <button className={u.btn} style={{ marginBottom: 8, height: 40, fontSize: 13 }} onClick={() => work('已備份（示意）')}>立即備份</button>
          <button className={`${u.btn} ${u.ghost}`} style={{ height: 40, fontSize: 13 }} onClick={() => work('已還原至昨天的備份（示意）')}>還原上次備份</button>
        </Modal>
      )}
    </Page>
  )
}
