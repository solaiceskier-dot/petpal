import { createContext, type MutableRefObject } from 'react'

/** 頁首右上角按鈕：none=無、add=⊕ 新增、save=✓ 儲存 */
export type HeaderMode = 'none' | 'add' | 'save'
export interface HeaderActions { onBack?: () => void; onAdd?: () => void; onSave?: () => void }
export interface HeaderCtxValue { setMode: (m: HeaderMode) => void; actions: MutableRefObject<HeaderActions> }

export const HeaderCtx = createContext<HeaderCtxValue>({ setMode: () => {}, actions: { current: {} } })
