import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { host } from '../../components/portal'
import { useForestPet } from './data'
import s from './forest.module.css'

/** 右上角目前寵物的圓形頭貼；點按開啟清單，切換後規劃森林的資料也跟著切換 */
export default function PetSwitch({ onSwitch }: { onSwitch?: () => void }) {
  const { pets, pet, setPid } = useForestPet()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  if (!pet) return null
  const av = (p: typeof pet) => <i className={s.pav} style={p.photo ? { backgroundImage: `url(${p.photo})` } : undefined}>{!p.photo && p.name.slice(0, 1)}</i>
  return (
    <>
      <button className={s.petBtn} onClick={() => setOpen(true)} aria-label={`目前寵物：${pet.name}，點按切換`}>{av(pet)}</button>
      {open && createPortal(
        <div className={s.pmBack} onClick={() => setOpen(false)}>
          <div className={s.pm} role="listbox" aria-label="切換寵物" onClick={(e) => e.stopPropagation()}>
            <b>切換寵物</b>
            {pets.map((p) => (
              <button key={p.id} role="option" aria-selected={p.id === pet.id} className={p.id === pet.id ? s.on : ''} onClick={() => { setPid(p.id); setOpen(false); if (p.id !== pet.id) onSwitch?.() }}>
                {av(p)}<span>{p.name}</span>{p.id === pet.id && <em>目前</em>}
              </button>
            ))}
            <button className={s.pmAdd} onClick={() => { setOpen(false); nav('/me/pet/new') }}><i className={s.pav}>＋</i><span>新增寵物</span></button>
          </div>
        </div>, host())}
    </>
  )
}
