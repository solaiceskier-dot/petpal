import { useRef, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ACTIVE_PET_KEY, useProfile, type Med, type Pet } from '../../data/game'
import { uid, useStored } from '../../data/storage'
import { compressImage } from '../../components/Photo'
import { SaveCheckIcon } from '../../components/Icons'
import { DownIcon, PencilSmallIcon, TrashSmallIcon } from '../../components/IconsV2'
import TopBar from '../../components/TopBar'
import Modal from '../../components/Modal'
import Confirm from '../../components/Confirm'
import DangerConfirm from '../../components/DangerConfirm'
import Notice from '../../components/Notice'
import useLeaveGuard from '../../components/useLeaveGuard'
import u from '../../components/ui.module.css'
import BottomNav from '../../components/BottomNav'
import s from './me.module.css'

const Check = ({ onClick }: { onClick: () => void }) => <button onClick={onClick} aria-label="儲存"><SaveCheckIcon /></button>
const Prompt = ({ title, fields, onOk, onClose }: { title: string; fields: { key: string; ph: string; init?: string }[]; onOk: (v: Record<string, string>) => void; onClose: () => void }) => {
  const [v, setV] = useState<Record<string, string>>(Object.fromEntries(fields.map((f) => [f.key, f.init ?? ''])))
  return (
    <Modal onClose={onClose} width={290} plain>
      <p style={{ margin: '-8px 0 14px', fontSize: 14, fontWeight: 700, textAlign: 'center' }}>{title}</p>
      {fields.map((f) => <input key={f.key} className={s.in} style={{ marginBottom: 10 }} placeholder={f.ph} value={v[f.key]} onChange={(e) => setV((o) => ({ ...o, [f.key]: e.target.value }))} />)}
      <button className={u.btn} style={{ fontSize: 14 }} onClick={() => onOk(v)}>確定</button>
    </Modal>
  )
}
const F = ({ label, children }: { label: string; children: ReactNode }) => <div className={s.fld}><label>{label}</label>{children}</div>
const Select = ({ value, onChange, options, label }: { value: string; onChange: (v: string) => void; options: [string, string][]; label: string }) => (
  <div className={s.sel}>
    <select className={s.in} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
    <i><DownIcon /></i>
  </div>
)
const REGIONS = ['台北市', '新北市', '桃園市', '新竹市', '新竹縣', '苗栗縣', '台中市', '彰化縣', '南投縣', '雲林縣', '嘉義市', '嘉義縣', '台南市', '高雄市', '屏東縣', '宜蘭縣', '花蓮縣', '台東縣', '基隆市', '澎湖縣', '金門縣', '連江縣']

export function OwnerForm() {
  const nav = useNavigate()
  const { owner, setOwner, pets } = useProfile()
  const [d, setD] = useState(owner)
  const [add, setAdd] = useState(false)
  const [rm, setRm] = useState<number | null>(null)
  const [saved, setSaved] = useState(false)
  const [base] = useState(() => JSON.stringify(owner))
  const { requestLeave, dialog } = useLeaveGuard(!saved && JSON.stringify(d) !== base, () => nav(-1))
  const file = useRef<HTMLInputElement>(null)
  const n = pets[0]?.name ?? '毛孩'
  const regions = REGIONS.includes(d.region) ? REGIONS : [d.region, ...REGIONS]
  return (
    <div className={s.page}>
      <TopBar title="編輯個人資料" onBack={requestLeave} right={<Check onClick={() => { setOwner({ ...d, nick: d.nick.trim() || owner.nick }); setSaved(true) }} />} />
      <div className={s.inner}>
        <div className={s.avatarBig}>
          <div className={s.avatar}>{d.photo && <img src={d.photo} alt="" />}</div>
          <button className={s.pen} onClick={() => file.current?.click()} aria-label="更換照片"><PencilSmallIcon /></button>
          <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) setD({ ...d, photo: await compressImage(f, 400) }) }} />
        </div>
        <button className={s.link} onClick={() => file.current?.click()}>更換照片</button>
        <div className={s.card}>
          <h2>關於我</h2>
          <F label="稱呼"><input className={s.in} value={d.nick} onChange={(e) => setD({ ...d, nick: e.target.value })} /></F>
          <F label="所在地區"><Select label="所在地區" value={d.region} onChange={(v) => setD({ ...d, region: v })} options={regions.map((r) => [r, r])} /></F>
          <F label="陪伴毛孩的時間">
            <div className={s.two}>
              <div className={s.withUnit}><input className={s.in} inputMode="numeric" value={d.years} onChange={(e) => setD({ ...d, years: e.target.value.replace(/\D/g, '') })} /><span>年</span></div>
              <div className={s.withUnit}><input className={s.in} inputMode="numeric" value={d.months} onChange={(e) => setD({ ...d, months: e.target.value.replace(/\D/g, '') })} /><span>個月</span></div>
            </div>
          </F>
        </div>
        <div className={s.card}>
          <h2>照護夥伴</h2>
          {d.carers.map((c, i) => (
            <div key={i} className={s.partner}>
              <span className={s.pAv}>{c.slice(0, 1)}</span>
              <span className={s.txt}><b>{c}</b><small>可查看照護紀錄</small></span>
              <button className={s.remove} onClick={() => setRm(i)}><TrashSmallIcon />移除</button>
            </div>
          ))}
          <button className={s.dash} onClick={() => setAdd(true)}>＋ 邀請照護夥伴</button>
        </div>
      </div>
      {add && <Prompt title="邀請照護夥伴" fields={[{ key: 'n', ph: '稱呼，例如：阿姨' }]} onClose={() => setAdd(false)} onOk={(v) => { if (v.n.trim()) setD({ ...d, carers: [...d.carers, v.n.trim()] }); setAdd(false) }} />}
      {rm !== null && <DangerConfirm title={`要移除照護夥伴「${d.carers[rm]}」嗎？`} body={`移除後，${d.carers[rm]}將無法再查看${n}的照護紀錄，也不會收到用藥提醒。之後隨時可以再邀請。`} yesLabel="移除" onNo={() => setRm(null)} onYes={() => { setD({ ...d, carers: d.carers.filter((_, j) => j !== rm) }); setRm(null) }} />}
      {dialog}
      {saved && <Notice text="資料已儲存!" onDone={() => nav(-1)} />}
      <BottomNav />
    </div>
  )
}

const STAGES = ['穩定', '需密切觀察', '安寧照護中']
const WALKS = ['未安排', '約 5 分鐘', '約 10 分鐘', '約 20 分鐘', '約 30 分鐘', '約 1 小時']
const YEARS = Array.from({ length: 31 }, (_, i) => String(i))
const MONTHS = Array.from({ length: 12 }, (_, i) => String(i))
const blank = (): Pet => ({ id: uid(), name: '', species: '狗', breed: '', ageY: '0', ageM: '0', gender: '男生', weight: '', photo: '', stage: '穩定', disease: '', meds: [], diet: '', activity: '未安排', updated: '剛剛' })

export function PetForm() {
  const nav = useNavigate()
  const { petId } = useParams()
  const { pets, setPets, setPetIdx } = useProfile()
  const [, setActive] = useStored<string>(ACTIVE_PET_KEY, '')
  const isNew = petId === 'new'
  const [d, setD] = useState<Pet>(() => (isNew ? blank() : pets.find((p) => p.id === petId) ?? blank()))
  const [med, setMed] = useState<{ m: Med | null } | null>(null)
  const [ask, setAsk] = useState(false)
  const [askDel, setAskDel] = useState(false)
  const [saved, setSaved] = useState(false)
  const [base] = useState(() => JSON.stringify(d))
  const { requestLeave, dialog } = useLeaveGuard(!saved && JSON.stringify(d) !== base, () => nav(-1))
  const file = useRef<HTMLInputElement>(null)
  const set = (p: Partial<Pet>) => setD((o) => ({ ...o, ...p }))
  const save = () => {
    const clean = { ...d, name: d.name.trim() || '毛孩', updated: '剛剛' }
    setPets((l) => (isNew ? [...l, clean] : l.map((p) => (p.id === clean.id ? clean : p))))
    if (isNew) setActive(clean.id)
    if (isNew) setPetIdx(pets.length)
    setSaved(true)
  }
  const nm = d.name || '這隻毛孩'
  const pick = () => file.current?.click()
  const speciesOpts = ['狗', '貓', '其他']
  return (
    <div className={s.page}>
      <TopBar title={isNew ? '新增毛孩資料' : '編輯毛孩資料'} onBack={requestLeave} right={<Check onClick={save} />} />
      <div className={s.inner}>
        <div className={s.hd}><h2>基本資料</h2><button onClick={pick}>更換照片</button></div>
        <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) set({ photo: await compressImage(f, 640) }) }} />
        {d.photo ? <img className={s.banner2} src={d.photo} alt="" onClick={pick} /> : <div className={s.banner2} onClick={pick} />}
        <div className={s.card}>
          <div style={{ height: 14 }} />
          <F label="名字"><input className={s.in} value={d.name} onChange={(e) => set({ name: e.target.value })} /></F>
          <div className={s.two}>
            <F label="物種"><Select label="物種" value={d.species} onChange={(v) => set({ species: v })} options={(speciesOpts.includes(d.species) ? speciesOpts : [d.species, ...speciesOpts]).map((x) => [x, x])} /></F>
            <F label="品種"><input className={s.in} value={d.breed} onChange={(e) => set({ breed: e.target.value })} /></F>
          </div>
          <F label="年齡（不確定可估計）">
            <div className={s.two}>
              <Select label="歲" value={d.ageY} onChange={(v) => set({ ageY: v })} options={YEARS.map((y) => [y, `${y} 歲`])} />
              <Select label="個月" value={d.ageM} onChange={(v) => set({ ageM: v })} options={MONTHS.map((m) => [m, `${m} 個月`])} />
            </div>
          </F>
          <div className={s.two}>
            <F label="性別"><Select label="性別" value={d.gender} onChange={(v) => set({ gender: v })} options={[['男生', '男生'], ['女生', '女生']]} /></F>
            <F label="體重"><div className={s.withUnit}><input className={s.in} inputMode="decimal" value={d.weight} onChange={(e) => set({ weight: e.target.value })} /><span>公斤</span></div></F>
          </div>
          <F label="每日散步"><Select label="每日散步" value={d.activity} onChange={(v) => set({ activity: v })} options={(WALKS.includes(d.activity) ? WALKS : [d.activity, ...WALKS]).map((x) => [x, x])} /></F>
        </div>

        <div className={s.card}>
          <h2>身體與照護</h2>
          <F label="目前照護階段">
            <div className={s.stage}>{STAGES.map((x) => <button key={x} className={d.stage === x ? s.on : ''} onClick={() => set({ stage: x })}>{x}</button>)}</div>
          </F>
          <F label="疾病或診斷"><input className={s.in} value={d.disease} onChange={(e) => set({ disease: e.target.value })} /></F>
          <F label="日常用藥（可多筆）">
            {d.meds.map((m) => <button key={m.id} className={s.med} onClick={() => setMed({ m })}><b>{m.name}</b><small>{m.freq}</small></button>)}
            <button className={s.dash} style={{ height: 42, marginBottom: 0 }} onClick={() => setMed({ m: null })}>＋ 新增用藥</button>
          </F>
          <F label="飲食與過敏備註"><textarea className={s.in} rows={3} value={d.diet} onChange={(e) => set({ diet: e.target.value })} /></F>
        </div>
        <div className={s.actions}>
          {!d.memorial && <button className={s.mem} disabled={isNew} onClick={() => setAsk(true)}>設為紀念</button>}
          <button className={s.del} onClick={() => setAskDel(true)}>刪除資料</button>
        </div>
        {d.memorial && <button className={s.unmem} onClick={() => set({ memorial: false })}>取消紀念模式</button>}
      </div>
      {med && <Prompt title={med.m ? '編輯用藥' : '新增用藥'} fields={[{ key: 'name', ph: '藥名，例如：皮下輸液', init: med.m?.name }, { key: 'freq', ph: '頻率，例如：每日 1 次・20:00', init: med.m?.freq }]}
        onClose={() => setMed(null)}
        onOk={(v) => { if (v.name.trim()) set({ meds: med.m ? d.meds.map((x) => (x.id === med.m!.id ? { ...x, name: v.name, freq: v.freq } : x)) : [...d.meds, { id: uid(), name: v.name, freq: v.freq }] }); setMed(null) }} />}
      {askDel && <DangerConfirm title={isNew ? '要放棄新增嗎？' : `要刪除${nm}的資料嗎？`} body={isNew ? '放棄後，剛剛填寫的內容不會被保留。' : `刪除後，${nm}的照護紀錄與回憶將無法復原。如果想好好留著，可以選擇「設為紀念」。`} yesLabel={isNew ? '放棄' : '刪除'} onNo={() => setAskDel(false)}
        onYes={() => { if (!isNew) { setPets((l) => l.filter((p) => p.id !== d.id)); setPetIdx(0) } setAskDel(false); nav(-1) }} />}
      {dialog}
      {saved && <Notice text="資料已儲存!" onDone={() => nav(-1)} />}
      {ask && <Confirm text={`將「${d.name}」設為紀念模式？`} yesLabel="設為紀念" noLabel="取消" onNo={() => setAsk(false)} onYes={() => { set({ memorial: true }); setAsk(false) }} />}
      <BottomNav />
    </div>
  )
}
