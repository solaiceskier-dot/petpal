import { useRef, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useProfile, type Med, type Pet } from '../../data/game'
import { uid } from '../../data/storage'
import { compressImage } from '../../components/Photo'
import { SaveCheckIcon } from '../../components/Icons'
import TopBar from '../../components/TopBar'
import Modal from '../../components/Modal'
import Confirm from '../../components/Confirm'
import Notice from '../../components/Notice'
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
const K = ({ children }: { children: ReactNode }) => <label className={s.k}>{children}</label>

export function OwnerForm() {
  const nav = useNavigate()
  const { owner, setOwner } = useProfile()
  const [d, setD] = useState(owner)
  const [add, setAdd] = useState(false)
  const [saved, setSaved] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  return (
    <div className="scroll" style={{ background: '#fff' }}>
      <TopBar title="我的飼養資料" right={<Check onClick={() => { setOwner({ ...d, nick: d.nick.trim() || owner.nick }); setSaved(true) }} />} />
      <div className={s.form}>
        <div className={s.avatarBig}>{d.photo && <img src={d.photo} alt="" />}<button className={s.cam} onClick={() => file.current?.click()} aria-label="更換照片">📷</button>
          <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) setD({ ...d, photo: await compressImage(f, 400) }) }} /></div>
        <h3>關於我</h3>
        <K>稱呼</K><input className={s.in} value={d.nick} onChange={(e) => setD({ ...d, nick: e.target.value })} />
        <K>所在地區</K><input className={s.in} value={d.region} onChange={(e) => setD({ ...d, region: e.target.value })} />
        <K>飼養經驗</K>
        <div className={s.two}>
          <input className={s.in} inputMode="numeric" value={d.years} placeholder="年" onChange={(e) => setD({ ...d, years: e.target.value.replace(/\D/g, '') })} />
          <input className={s.in} inputMode="numeric" value={d.months} placeholder="個月" onChange={(e) => setD({ ...d, months: e.target.value.replace(/\D/g, '') })} />
        </div>
        <h3 style={{ marginTop: 34 }}>共同照護人</h3>
        {d.carers.map((c, i) => <div key={i} className={s.person}><i />{c}</div>)}
        <button className={s.dash} onClick={() => setAdd(true)}>＋ 新增對象</button>
      </div>
      {add && <Prompt title="新增共同照護人" fields={[{ key: 'n', ph: '稱呼，例如：豆咪姑姑' }]} onClose={() => setAdd(false)} onOk={(v) => { if (v.n.trim()) setD({ ...d, carers: [...d.carers, v.n.trim()] }); setAdd(false) }} />}
      {saved && <Notice text="資料已儲存!" onDone={() => nav(-1)} />}
      <BottomNav />
    </div>
  )
}

const STAGES = ['穩定', '需密切觀察', '安寧照護中']
const YEARS = Array.from({ length: 31 }, (_, i) => String(i))
const MONTHS = Array.from({ length: 12 }, (_, i) => String(i))
const blank = (): Pet => ({ id: uid(), name: '', species: '', breed: '', ageY: '0', ageM: '0', gender: '男生', weight: '', photo: '', stage: '穩定', disease: '', meds: [], diet: '', activity: '', updated: '剛剛' })

export function PetForm() {
  const nav = useNavigate()
  const { petId } = useParams()
  const { pets, setPets, setPetIdx } = useProfile()
  const isNew = petId === 'new'
  const [d, setD] = useState<Pet>(() => (isNew ? blank() : pets.find((p) => p.id === petId) ?? blank()))
  const [med, setMed] = useState<{ m: Med | null } | null>(null)
  const [ask, setAsk] = useState(false)
  const [askDel, setAskDel] = useState(false)
  const [saved, setSaved] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const set = (p: Partial<Pet>) => setD((o) => ({ ...o, ...p }))
  const save = () => {
    const clean = { ...d, name: d.name.trim() || '毛孩', updated: '剛剛' }
    setPets((l) => (isNew ? [...l, clean] : l.map((p) => (p.id === clean.id ? clean : p))))
    if (isNew) setPetIdx(pets.length)
    setSaved(true)
  }
  return (
    <div className="scroll" style={{ background: '#fff' }}>
      <TopBar title={isNew ? '新增毛孩資料' : '編輯毛孩資料'} right={<Check onClick={save} />} />
      <div className={s.form}>
        <div className={s.head}><h3>基本資料</h3><button onClick={() => file.current?.click()}>更換照片</button></div>
        <div className={s.banner} onClick={() => file.current?.click()}>{d.photo && <img src={d.photo} alt="" />}</div>
        <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) set({ photo: await compressImage(f, 640) }) }} />
        <K>名字</K><input className={s.in} value={d.name} onChange={(e) => set({ name: e.target.value })} />
        <div className={s.two}>
          <div><K>物種</K><input className={s.in} value={d.species} placeholder="狗／貓" onChange={(e) => set({ species: e.target.value })} /></div>
          <div><K>品種</K><input className={s.in} value={d.breed} onChange={(e) => set({ breed: e.target.value })} /></div>
        </div>
        <K>生日或年齡（不確定可估計）</K>
        <div className={s.two}>
          <select className={`${s.in} ${s.sel2}`} value={d.ageY} onChange={(e) => set({ ageY: e.target.value })}>{YEARS.map((y) => <option key={y} value={y}>{y} 歲</option>)}</select>
          <select className={`${s.in} ${s.sel2}`} value={d.ageM} onChange={(e) => set({ ageM: e.target.value })}>{MONTHS.map((m) => <option key={m} value={m}>{m} 個月</option>)}</select>
        </div>
        <div className={s.two}>
          <div><K>性別</K><select className={`${s.in} ${s.sel2}`} value={d.gender} onChange={(e) => set({ gender: e.target.value })}><option>男生</option><option>女生</option></select></div>
          <div><K>體重（kg）</K><input className={s.in} inputMode="decimal" value={d.weight} onChange={(e) => set({ weight: e.target.value })} /></div>
        </div>

        <div className={s.health}>
          <h4>健康狀態</h4>
          <K>目前照護階段</K>
          <div className={s.chips}>{STAGES.map((x) => <button key={x} className={d.stage === x ? s.sel : ''} onClick={() => set({ stage: x })}>{x}</button>)}</div>
          <K>疾病或診斷</K><input className={s.in} value={d.disease} onChange={(e) => set({ disease: e.target.value })} />
          <K>用藥（可多筆）</K>
          {d.meds.map((m) => <button key={m.id} className={s.med} onClick={() => setMed({ m })}><span>{m.name}</span><small>{m.freq}</small></button>)}
          <button className={s.dash} style={{ height: 40, marginTop: 8 }} onClick={() => setMed({ m: null })}>＋ 新增用藥</button>
          <K>飲食與過敏備註</K><textarea className={s.area} value={d.diet} onChange={(e) => set({ diet: e.target.value })} />
        </div>
        <div className={s.actions}>
          {!d.memorial && <button className={s.pinkBtn} disabled={isNew} onClick={() => setAsk(true)}>設為紀念</button>}
          <button className={s.lineBtn} onClick={() => setAskDel(true)}>刪除資料</button>
        </div>
        {d.memorial && <button className={s.memorial} onClick={() => set({ memorial: false })}>取消紀念模式</button>}
      </div>
      {med && <Prompt title={med.m ? '編輯用藥' : '新增用藥'} fields={[{ key: 'name', ph: '藥名，例如：皮下輸液', init: med.m?.name }, { key: 'freq', ph: '頻率，例如：每日 1 次・20:00', init: med.m?.freq }]}
        onClose={() => setMed(null)}
        onOk={(v) => { if (v.name.trim()) set({ meds: med.m ? d.meds.map((x) => (x.id === med.m!.id ? { ...x, name: v.name, freq: v.freq } : x)) : [...d.meds, { id: uid(), name: v.name, freq: v.freq }] }); setMed(null) }} />}
      {askDel && <Confirm outline text={isNew ? '確定放棄新增這隻毛孩？' : `確定刪除「${d.name || '這隻毛孩'}」的資料？`} yesLabel={isNew ? '放棄' : '刪除'} onNo={() => setAskDel(false)}
        onYes={() => { if (!isNew) { setPets((l) => l.filter((p) => p.id !== d.id)); setPetIdx(0) } setAskDel(false); nav(-1) }} />}
      {saved && <Notice text="資料已儲存!" onDone={() => nav(-1)} />}
      {ask && <Confirm text={`將「${d.name}」設為紀念模式？`} yesLabel="設為紀念" noLabel="取消" onNo={() => setAsk(false)} onYes={() => { set({ memorial: true }); setAsk(false) }} />}
      <BottomNav />
    </div>
  )
}
