import s from './Dropdown.module.css'
/** 小型下拉選單；點選單外面關閉 */
export default function Dropdown({ options, value, onPick, onClose, left = 0, top = 28 }: { options: string[]; value?: string; onPick: (v: string) => void; onClose: () => void; left?: number; top?: number }) {
  return (
    <>
      <div className={s.shield} onClick={onClose} />
      <ul className={s.menu} style={{ left, top }}>
        {options.map((o) => (
          <li key={o} onClick={() => { onPick(o); onClose() }}>{o}{o === value && <i />}</li>
        ))}
      </ul>
    </>
  )
}
