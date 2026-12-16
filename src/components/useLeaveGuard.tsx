import { useState, type ReactNode } from 'react'
import DangerConfirm from './DangerConfirm'

/** 有更改未儲存時，按返回先詢問；沒有更改則直接離開。回傳 requestLeave（給返回鈕）與 dialog（放進畫面）。 */
export default function useLeaveGuard(dirty: boolean, leave: () => void): { requestLeave: () => void; dialog: ReactNode } {
  const [ask, setAsk] = useState(false)
  const requestLeave = () => (dirty ? setAsk(true) : leave())
  const dialog = ask ? <DangerConfirm title="有更改尚未儲存" body="是否返回？返回後，剛剛的更改將不會被保留。" yesLabel="返回" noLabel="繼續編輯" onNo={() => setAsk(false)} onYes={() => { setAsk(false); leave() }} /> : null
  return { requestLeave, dialog }
}
