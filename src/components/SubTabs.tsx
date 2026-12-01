import s from './SubTabs.module.css'
export default function SubTabs({ labels, active, onChange }: { labels: string[]; active: number; onChange: (i: number) => void }) {
  return (
    <div className={s.tabs}>
      {labels.map((l, i) => (
        <button key={l} className={i === active ? s.on : ''} onClick={() => onChange(i)}>{l}</button>
      ))}
    </div>
  )
}
