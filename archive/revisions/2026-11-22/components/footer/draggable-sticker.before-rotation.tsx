"use client"

import { useRef, type ReactNode, type RefObject } from "react"
import styles from "./desk-scene.module.css"

type Drag = {
  pointer: number
  x: number
  y: number
  left: number
  top: number
  moved: boolean
}

function place(button: HTMLButtonElement, x: number, y: number) {
  const lid = button.parentElement
  if (!lid) return
  const left = Math.max(
    4,
    Math.min(x, lid.clientWidth - button.offsetWidth - 4)
  )
  const top = Math.max(
    4,
    Math.min(y, lid.clientHeight - button.offsetHeight - 4)
  )
  button.style.left = `${(left / lid.clientWidth) * 100}%`
  button.style.top = `${(top / lid.clientHeight) * 100}%`
  button.style.right = "auto"
  button.style.bottom = "auto"
}

export function DraggableSticker({
  children,
  className,
  label,
  onActivate,
  buttonRef,
}: {
  children: ReactNode
  className: string
  label: string
  onActivate?: () => void
  buttonRef?: RefObject<HTMLButtonElement | null>
}) {
  const drag = useRef<Drag | null>(null)
  const suppressClick = useRef(false)
  return (
    <button
      ref={buttonRef}
      type="button"
      className={`${styles.movableSticker} ${className}`}
      aria-label={label}
      title="Drag to move. Use arrow keys when focused."
      onPointerDown={(event) => {
        if (event.button !== 0) return
        suppressClick.current = false
        drag.current = {
          pointer: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          left: event.currentTarget.offsetLeft,
          top: event.currentTarget.offsetTop,
          moved: false,
        }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        const start = drag.current
        if (!start || start.pointer !== event.pointerId) return
        const dx = event.clientX - start.x,
          dy = event.clientY - start.y
        if (!start.moved && Math.hypot(dx, dy) < 5) return
        start.moved = true
        event.currentTarget.dataset.dragging = "true"
        place(event.currentTarget, start.left + dx, start.top + dy)
      }}
      onPointerUp={(event) => {
        suppressClick.current = !!drag.current?.moved
        drag.current = null
        delete event.currentTarget.dataset.dragging
        if (event.currentTarget.hasPointerCapture(event.pointerId))
          event.currentTarget.releasePointerCapture(event.pointerId)
      }}
      onPointerCancel={(event) => {
        drag.current = null
        suppressClick.current = true
        delete event.currentTarget.dataset.dragging
      }}
      onClick={(event) => {
        if (suppressClick.current && event.detail !== 0) {
          event.preventDefault()
          return
        }
        onActivate?.()
      }}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 24 : 8
        const moves: Record<string, [number, number]> = {
          ArrowLeft: [-step, 0],
          ArrowRight: [step, 0],
          ArrowUp: [0, -step],
          ArrowDown: [0, step],
        }
        const move = moves[event.key]
        if (!move) return
        event.preventDefault()
        place(
          event.currentTarget,
          event.currentTarget.offsetLeft + move[0],
          event.currentTarget.offsetTop + move[1]
        )
      }}
    >
      {children}
    </button>
  )
}
