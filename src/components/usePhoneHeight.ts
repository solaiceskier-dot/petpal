import { useEffect, useLayoutEffect, useState } from 'react'
import { host } from './portal'

/** 手機框實際可視高度（iPhone Safari 有網址列時只有約 664px，會隨工具列收合／轉向變動） */
export default function usePhoneHeight(): number {
  const read = () => host().clientHeight || window.innerHeight || 844
  const [h, setH] = useState(read)
  useLayoutEffect(() => { setH(read()) }, [])
  useEffect(() => {
    const f = () => setH(read())
    window.addEventListener('resize', f); window.addEventListener('orientationchange', f)
    window.visualViewport?.addEventListener('resize', f)
    return () => { window.removeEventListener('resize', f); window.removeEventListener('orientationchange', f); window.visualViewport?.removeEventListener('resize', f) }
  }, [])
  return h
}
