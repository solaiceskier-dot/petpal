import { useEffect, useRef, useState } from 'react'

/** 點一下變輸入框，Enter 或點外面儲存 */
export default function EditableText({ value, onSave, placeholder, className, inputClassName }: { value: string; onSave: (v: string) => void; placeholder?: string; className?: string; inputClassName?: string }) {
  const [edit, setEdit] = useState(false)
  const [draft, setDraft] = useState(value)
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => { if (edit) { ref.current?.focus(); ref.current?.select() } }, [edit])
  const commit = () => { setEdit(false); const v = draft.trim(); if (v !== value) onSave(v || value) }
  if (edit) {
    return <input ref={ref} className={inputClassName ?? className} value={draft} placeholder={placeholder}
      style={{ font: 'inherit', background: 'transparent', border: 0, borderBottom: '1.5px solid var(--accent)', outline: 'none', padding: 0, width: `${Math.max(draft.length, 4) * 1.15 + 1}em`, maxWidth: '100%', color: 'inherit' }}
      onChange={(e) => setDraft(e.target.value)} onBlur={commit}
      onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') { setDraft(value); setEdit(false) } }} />
  }
  return <span className={className} onClick={() => { setDraft(value); setEdit(true) }} style={{ cursor: 'text' }}>{value || placeholder}</span>
}
