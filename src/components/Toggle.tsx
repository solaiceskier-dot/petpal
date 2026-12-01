export default function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      style={{ position: 'relative', width: 68, height: 28, borderRadius: 14, background: on ? '#95d1a2' : '#6b6b6b', transition: 'background .15s', flex: 'none' }}>
      <span style={{ position: 'absolute', top: 3, left: on ? 43 : 3, width: 22, height: 22, borderRadius: 11, background: '#fff', transition: 'left .15s' }} />
    </button>
  )
}
