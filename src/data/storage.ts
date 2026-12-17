import { useCallback, useEffect, useState } from 'react'
import { CLEAR_ON_LOAD } from '../config'

const PREFIX = 'petpal:v2:'

if (CLEAR_ON_LOAD) {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k))
  } catch { /* ignore */ }
}

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw == null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function save<T>(key: string, value: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch (e) {
    console.warn('localStorage 寫入失敗', e)
  }
}

export function useStored<T>(key: string, fallback: T) {
  const [state, setState] = useState<{ key: string; value: T }>(() => ({ key, value: load(key, fallback) }))
  // key 改變（例如切換寵物）時，重新讀取該 key 的資料
  let cur = state
  if (state.key !== key) { cur = { key, value: load(key, fallback) }; setState(cur) }
  const value = cur.value
  const setValue = useCallback((v: T | ((o: T) => T)) => {
    setState((o) => (o.key === key ? { key, value: typeof v === 'function' ? (v as (o: T) => T)(o.value) : v } : o))
  }, [key])
  useEffect(() => { if (state.key === key) save(key, state.value) }, [key, state])
  const update = useCallback((fn: (v: T) => T) => setValue(fn), [setValue])
  return [value, setValue, update] as const
}

export const uid = () => Math.random().toString(36).slice(2, 10)
