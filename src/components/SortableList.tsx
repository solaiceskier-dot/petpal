import { type ReactNode, useState } from 'react'
import { DndContext, MouseSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Confirm from './Confirm'

function Row({ id, children }: { id: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} data-noswipe
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 5 : undefined, opacity: isDragging ? 0.9 : 1, touchAction: 'pan-y', userSelect: 'none', WebkitTouchCallout: 'none', position: 'relative' }}>
      {children}
    </div>
  )
}

/** 長按後拖曳換順序；長按不動 → 確認後刪除 */
export default function SortableList<T extends { id: string }>({ items, onChange, render, gap = 16 }: { items: T[]; onChange: (next: T[]) => void; render: (item: T, index: number) => ReactNode; gap?: number }) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { delay: 450, tolerance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 450, tolerance: 8 } }),
  )
  const [toDelete, setToDelete] = useState<string | null>(null)
  const onEnd = (e: DragEndEvent) => {
    document.body.removeAttribute('data-dragging')
    const { active, over, delta } = e
    if (over && active.id !== over.id) {
      const a = items.findIndex((i) => i.id === active.id), b = items.findIndex((i) => i.id === over.id)
      onChange(arrayMove(items, a, b))
    } else if (Math.abs(delta.x) < 6 && Math.abs(delta.y) < 6) {
      setToDelete(String(active.id))
    }
  }
  return (
    <>
      <DndContext sensors={sensors} collisionDetection={closestCenter}
        onDragStart={() => { document.body.setAttribute('data-dragging', '1'); navigator.vibrate?.(15) }}
        onDragCancel={() => document.body.removeAttribute('data-dragging')} onDragEnd={onEnd}>
        <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <div style={{ display: 'flex', flexDirection: 'column', gap }}>
            {items.map((it, i) => <Row key={it.id} id={it.id}>{render(it, i)}</Row>)}
          </div>
        </SortableContext>
      </DndContext>
      {toDelete && <Confirm onNo={() => setToDelete(null)} onYes={() => { onChange(items.filter((i) => i.id !== toDelete)); setToDelete(null) }} />}
    </>
  )
}
