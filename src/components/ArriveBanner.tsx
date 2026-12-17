import { createPortal } from 'react-dom'
import { host } from './portal'
import s from './ArriveBanner.module.css'

/** 導航回到 app 後，頂部彈出的「你已經抵達！」小視窗（Figma：點按後進入道具卡） */
export default function ArriveBanner({ name, onClick, color = '#4f9e88', bg = '#e6f4ee', lead = '你已經抵達！' }: { name: string; onClick: () => void; color?: string; bg?: string; lead?: string }) {
  return createPortal(
    <button className={s.bn} onClick={onClick} role="alert" aria-label={`${lead}${name}，點按翻開道具卡`}>
      <i style={{ background: bg, color }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.400-6.500 11-6.500 11z" /><circle cx="12" cy="10" r="2.300" /></svg></i>
      <span><small>{lead}</small><b>{name}</b></span>
    </button>,
    host(),
  )
}
