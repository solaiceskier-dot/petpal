import { useEffect, useLayoutEffect, useState } from 'react'
import { host } from './portal'

/** 手機框實際可視寬高（iPhone Safari 有網址列時高度約 664，會隨工具列收合／轉向變動） */
export default function usePhoneSize(): { w: number; h: number } {
  const read = () => ({ w: host().clientWidth || window.innerWidth || 375, h: host().clientHeight || window.innerHeight || 812 })
  const [size, setSize] = useState(read)
  useLayoutEffect(() => { setSize(read()) }, [])
  useEffect(() => {
    const f = () => setSize(read())
    window.addEventListener('resize', f); window.addEventListener('orientationchange', f)
    window.visualViewport?.addEventListener('resize', f)
    return () => { window.removeEventListener('resize', f); window.removeEventListener('orientationchange', f); window.visualViewport?.removeEventListener('resize', f) }
  }, [])
  return size
}
