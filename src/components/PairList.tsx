import { SmallPlusCircleIcon } from './Icons'
import u from './ui.module.css'

export interface Pair { a: string; b: string }

/** 推薦醫師／諮商師：可按 ⊕ 增加多位，每位「姓名＋專長」兩格 */
export default function PairList({ label, hints, value = [], onChange }: { label: string; hints: [string, string]; value?: Pair[]; onChange: (v: Pair[]) => void }) {
  const rows = value.length ? value : [{ a: '', b: '' }]
  const set = (i: number, k: 'a' | 'b', v: string) => onChange(rows.map((r, n) => (n === i ? { ...r, [k]: v } : r)))
  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, lineHeight: '21px', color: 'var(--muted)' }}>
        {label}
        <button type="button" className={u.iconBtn} style={{ width: 20, height: 20 }} onClick={() => onChange([...rows, { a: '', b: '' }])} aria-label="新增一位"><SmallPlusCircleIcon /></button>
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'flex', gap: 10, marginTop: i ? 6 : 2 }}>
          <input className={u.input} style={{ flex: '0 0 78px', width: 78 }} value={r.a} placeholder={hints[0]} onChange={(e) => set(i, 'a', e.target.value)} />
          <input className={u.input} style={{ flex: 1, minWidth: 0 }} value={r.b} placeholder={hints[1]} onChange={(e) => set(i, 'b', e.target.value)} />
        </div>
      ))}
    </div>
  )
}
