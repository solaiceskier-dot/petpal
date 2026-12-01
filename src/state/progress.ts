import { useCallback, useSyncExternalStore } from 'react'
import { load, save } from '../data/storage'

// 紀錄「哪些一次性畫面已看過」，例如 intro:1-2、tip:1-2:go
type Seen = Record<string, boolean>
let seen: Seen = load<Seen>('seen', {})
const listeners = new Set<() => void>()

export function hasSeen(key: string) { return !!seen[key] }
export function markSeen(key: string) {
  if (seen[key]) return
  seen = { ...seen, [key]: true }
  save('seen', seen)
  listeners.forEach((l) => l())
}
export function resetSeen() { seen = {}; save('seen', seen); listeners.forEach((l) => l()) }

export function useSeen(key: string): [boolean, () => void] {
  const subscribe = useCallback((cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb) } }, [])
  const v = useSyncExternalStore(subscribe, () => seen[key] === true)
  return [v, useCallback(() => markSeen(key), [key])]
}
