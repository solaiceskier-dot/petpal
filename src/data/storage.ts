import { useCallback, useEffect, useState } from 'react'
import { CLEAR_ON_LOAD } from '../config'

const PREFIX = 'petpal:v1:'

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
  const [value, setValue] = useState<T>(() => load(key, fallback))
  useEffect(() => save(key, value), [key, value])
  const update = useCallback((fn: (v: T) => T) => setValue((v) => fn(v)), [])
  return [value, setValue, update] as const
}

export const uid = () => Math.random().toString(36).slice(2, 10)
