"use client"

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react"
import type { StickerPlacement } from "./desk-sticker-library"
import styles from "./desk-scene.module.css"

type Drag = {
  pointer: number
  x: number
  y: number
  left: number
  top: number
  scaleX: number
  scaleY: number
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
  initialPlacement,
  onPlacementChange,
  onRemove,
  rotatable = true,
  canDrag = true,
  initialRotation = 0,
}: {
  children: ReactNode
  className: string
  label: string
  onActivate?: (button: HTMLButtonElement) => void
  buttonRef?: RefObject<HTMLButtonElement | null>
  initialPlacement?: StickerPlacement
  onPlacementChange?: (placement: StickerPlacement) => void
  onRemove?: () => void
  rotatable?: boolean
  canDrag?: boolean
  initialRotation?: number
}) {
  const localRef = useRef<HTMLButtonElement>(null)
  const element = buttonRef ?? localRef
  const drag = useRef<Drag | null>(null)
  const suppressClick = useRef(false)
  const lastTap = useRef(0)
  const activation = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [editing, setEditing] = useState(false)
  const [angle, setAngle] = useState(
    initialPlacement?.rotation ?? initialRotation
  )
  useEffect(() => {
    if (initialPlacement) setAngle(initialPlacement.rotation)
  }, [initialPlacement?.rotation])
  useEffect(
    () => () => {
      if (activation.current) clearTimeout(activation.current)
    },
    []
  )
  const commit = (rotation = angle) => {
    const button = element.current,
      lid = button?.parentElement
    if (!button || !lid) return
    onPlacementChange?.({
      x: (button.offsetLeft / lid.clientWidth) * 100,
      y: (button.offsetTop / lid.clientHeight) * 100,
      width:
        initialPlacement?.width ?? (button.offsetWidth / lid.clientWidth) * 100,
      rotation,
    })
  }
  const rotate = (value: number) => {
    const rotation = ((((value + 180) % 360) + 360) % 360) - 180
    setAngle(rotation)
    element.current?.style.setProperty("--sticker-angle", `${rotation}deg`)
    commit(rotation)
  }
  const style = {
    "--sticker-angle": `${angle}deg`,
    ...(initialPlacement
      ? {
          left: `${initialPlacement.x}%`,
          top: `${initialPlacement.y}%`,
          width: `${initialPlacement.width}%`,
          height: "auto",
          right: "auto",
          bottom: "auto",
        }
      : {}),
  } as CSSProperties
  return (
    <>
      <button
        ref={element}
        type="button"
        className={`${styles.movableSticker} ${className}`}
        style={style}
        aria-label={label}
        title={
          rotatable
            ? "Drag to move · double tap to rotate · R for rotation controls"
            : "Drag to move · tap to open"
        }
        onPointerDown={(event) => {
          suppressClick.current = false
          if (event.button !== 0 || !canDrag) return
          const parent = event.currentTarget.parentElement!
          const bounds = parent.getBoundingClientRect()
          drag.current = {
            pointer: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            left: event.currentTarget.offsetLeft,
            top: event.currentTarget.offsetTop,
            scaleX: bounds.width / parent.clientWidth || 1,
            scaleY: bounds.height / parent.clientHeight || 1,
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
          setEditing(false)
          event.currentTarget.dataset.dragging = "true"
          place(
            event.currentTarget,
            start.left + dx / start.scaleX,
            start.top + dy / start.scaleY
          )
        }}
        onPointerUp={(event) => {
          suppressClick.current = !!drag.current?.moved
          if (suppressClick.current) {
            commit()
            lastTap.current = 0
            if (activation.current) clearTimeout(activation.current)
          }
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
          if (!rotatable || event.detail === 0) {
            onActivate?.(event.currentTarget)
            return
          }
          const now = Date.now(),
            button = event.currentTarget
          if (now - lastTap.current < 320) {
            if (activation.current) clearTimeout(activation.current)
            setEditing(true)
            lastTap.current = 0
            return
          }
          lastTap.current = now
          if (onActivate && !editing)
            activation.current = setTimeout(() => onActivate(button), 320)
        }}
        onKeyDown={(event) => {
          if (rotatable && event.key.toLowerCase() === "r") {
            event.preventDefault()
            setEditing(true)
            return
          }
          if (!canDrag) return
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
          commit()
        }}
      >
        {children}
      </button>
      {editing && (
        <div
          className={styles.rotationTools}
          role="group"
          aria-label={`Rotate ${label}`}
          style={{
            left: `clamp(4px, ${Math.min(65, initialPlacement?.x ?? 10)}%, max(4px, calc(100% - 284px)))`,
            top: `${Math.min(78, (initialPlacement?.y ?? 10) + 8)}%`,
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setEditing(false)
              element.current?.focus()
            }
          }}
        >
          <span>ROTATE</span>
          <button
            type="button"
            onClick={() => rotate(angle - 15)}
            aria-label="Rotate left 15 degrees"
          >
            ↶
          </button>
          <input
            aria-label="Sticker rotation"
            type="range"
            min="-180"
            max="180"
            step="1"
            value={angle}
            onChange={(event) => rotate(Number(event.target.value))}
          />
          <button
            type="button"
            onClick={() => rotate(angle + 15)}
            aria-label="Rotate right 15 degrees"
          >
            ↷
          </button>
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label="Remove sticker"
            >
              ⌫
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setEditing(false)
              element.current?.focus()
            }}
            aria-label="Done rotating"
          >
            ✓
          </button>
        </div>
      )}
    </>
  )
}
