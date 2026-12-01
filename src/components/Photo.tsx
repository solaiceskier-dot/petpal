import { useRef } from 'react'
import { UploadIcon } from './Icons'
import s from './Photo.module.css'

/** 縮圖壓縮後存成 dataURL（localStorage 約 5MB 上限） */
export function compressImage(file: File, max = 720, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image load failed')) }
    img.src = url
  })
}

/** 單張照片上傳（心情、紀錄、親友、地點） */
export default function Photo({ value, onChange, height = 157 }: { value?: string; onChange: (v: string) => void; height?: number }) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <div className={s.box} style={{ height }} onClick={() => ref.current?.click()}>
      {value ? <img src={value} alt="" /> : <span className={s.empty}><UploadIcon /></span>}
      {value && <button className={s.clear} onClick={(e) => { e.stopPropagation(); onChange('') }} aria-label="移除照片">×</button>}
      <input ref={ref} type="file" accept="image/*" hidden onChange={async (e) => {
        const f = e.target.files?.[0]; e.target.value = ''
        if (f) onChange(await compressImage(f))
      }} />
    </div>
  )
}
