import { type ReactNode } from 'react'
import { DndContext, MouseSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

function Row({ id, children, disabled }: { id: string; children: ReactNode; disabled?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled })
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} role="group" tabIndex={-1} data-noswipe
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 5 : undefined, opacity: isDragging ? 0.92 : 1, touchAction: 'pan-y', userSelect: 'none', WebkitTouchCallout: 'none', position: 'relative', outline: 'none', filter: isDragging ? 'drop-shadow(0 8px 16px rgba(0,0,0,.22))' : undefined }}>
      {children}
    </div>
  )
}

/** 卡片清單：長按約 0.45 秒後可拖曳換順序（刪除請走各卡片自己的刪除鈕＋確認） */
export default function SortableList<T extends { id: string }>({ items, onChange, render, gap = 16, disabled }: { items: T[]; onChange: (next: T[]) => void; render: (item: T, index: number) => ReactNode; gap?: number; disabled?: boolean }) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { delay: 450, tolerance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 450, tolerance: 8 } }),
  )
  const onEnd = (e: DragEndEvent) => {
    document.body.removeAttribute('data-dragging')
    const { active, over } = e
    if (over && active.id !== over.id) {
      const a = items.findIndex((i) => i.id === active.id), b = items.findIndex((i) => i.id === over.id)
      onChange(arrayMove(items, a, b))
    }
  }
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter}
      onDragStart={() => { document.body.setAttribute('data-dragging', '1'); navigator.vibrate?.(15) }}
      onDragCancel={() => document.body.removeAttribute('data-dragging')} onDragEnd={onEnd}>
      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <div style={{ display: 'flex', flexDirection: 'column', gap }}>
          {items.map((it, i) => <Row key={it.id} id={it.id} disabled={disabled}>{render(it, i)}</Row>)}
        </div>
      </SortableContext>
    </DndContext>
  )
}
