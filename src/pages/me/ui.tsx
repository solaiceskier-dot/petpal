import type { ReactNode } from 'react'
import Modal from '../../components/Modal'
import { ChevRightIcon } from '../../components/IconsV2'
import s from './me.module.css'

/** 設定列：圖示方塊＋標題／說明＋右側值或開關＋箭頭 */
export function Row({ tile, icon, title, sub, value, onClick, right, danger, chev = true }: { tile?: string; icon?: ReactNode; title: string; sub?: string; value?: string; onClick?: () => void; right?: ReactNode; danger?: boolean; chev?: boolean }) {
  const body = (
    <>
      {icon && <span className={`${s.tile} ${tile ?? s.t1}`}>{icon}</span>}
      <span className={`${s.txt} ${danger ? s.danger : ''}`}><b>{title}</b>{sub && <small>{sub}</small>}</span>
      {value && <span className={s.val}>{value}</span>}
      {right}
      {onClick && chev && !right && <span className={s.chev}><ChevRightIcon /></span>}
    </>
  )
  return onClick ? <button className={s.row} onClick={onClick}>{body}</button> : <div className={s.row}>{body}</div>
}

export function Choice({ title, options, value, onPick, onClose }: { title: string; options: string[]; value: string; onPick: (v: string) => void; onClose: () => void }) {
  return (
    <Modal onClose={onClose} width={290} plain>
      <p style={{ margin: '-8px 0 14px', fontSize: 15, fontWeight: 700, textAlign: 'center' }}>{title}</p>
      {options.map((o) => (
        <button key={o} onClick={() => { onPick(o); onClose() }}
          style={{ display: 'block', width: '100%', height: 44, marginBottom: 8, borderRadius: 22, border: '1px solid var(--line)', fontSize: 14, fontWeight: o === value ? 700 : 500, background: o === value ? 'var(--navy)' : '#fff', color: o === value ? '#fff' : '#222' }}>{o}</button>
      ))}
    </Modal>
  )
}
