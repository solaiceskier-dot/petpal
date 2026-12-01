import { useRef } from 'react'
import { compressImage } from './Photo'
import { UploadIcon } from './Icons'
import u from './ui.module.css'
import s from './Photo.module.css'

/** 多張照片：一個上傳區，下方「新增照片」按鈕可繼續加 */
export default function MultiPhoto({ value = [], onChange }: { value?: string[]; onChange: (v: string[]) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  const latest = useRef(value); latest.current = value
  const pick = () => ref.current?.click()
  return (
    <div>
      {value.length === 0 ? (
        <div className={s.box} style={{ height: 157 }} onClick={pick}><span className={s.empty}><UploadIcon /></span></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {value.map((src, i) => (
            <div key={i} className={s.box} style={{ height: 157 }}>
              <img src={src} alt="" />
              <button className={s.clear} onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="移除照片">×</button>
            </div>
          ))}
        </div>
      )}
      <button type="button" className={`${u.btn} ${u.ghost}`} style={{ height: 32, fontSize: 12, marginTop: 10 }} onClick={pick}>新增照片</button>
      <input ref={ref} type="file" accept="image/*" multiple hidden onChange={async (e) => {
        const files = Array.from(e.target.files ?? []); e.target.value = ''
        if (!files.length) return
        const imgs = await Promise.all(files.map((f) => compressImage(f)))
        onChange([...latest.current, ...imgs])
      }} />
    </div>
  )
}
