import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { CardRotation } from '../types'

const DRAG_DEGREES_PER_PX = 0.5 // glisser de 360 px fait un demi-tour
const MAX_TILT_X = 35 // inclinaison haut/bas maximale en glissant, en degres
const HOVER_TILT = 12 // inclinaison maximale au survol de la souris, en degres
const KEY_STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 } // en demi-tours

// rest : la carte revient en place (transition douce) ; hover : elle suit la souris ;
// drag : elle suit le doigt ou la souris, sans transition.
type Mode = 'rest' | 'hover' | 'drag'

// Rotation de la carte de l'apercu 3D. Glisser la fait tourner librement ; au relache, elle se
// cale sur la face la plus proche (avant ou dos). Au survol de la souris, elle s'incline vers le
// pointeur. La lumiere (holo, reflet) suit la souris, ou l'angle de la carte quand on la tient
// (au doigt, sans survol). Fleches gauche et droite (ou flip) : demi-tour. Les gestionnaires
// vont sur un conteneur immobile (pas sur la carte qui tourne) : les positions restent justes.
export function useCardRotation(): CardRotation {
  const [reduceMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [halfTurns, setHalfTurns] = useState(0) // pair : face avant, impair : dos
  const [offset, setOffset] = useState({ x: 0, y: 0 }) // ecart en cours, en degres
  const [mode, setMode] = useState<Mode>('rest')
  const [pointer, setPointer] = useState({ x: 50, y: 50 }) // souris sur la carte, en %
  const dragStart = useRef<{ x: number; y: number } | null>(null)

  function rest() {
    setMode('rest')
    setOffset({ x: 0, y: 0 })
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return // clic gauche ou doigt
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStart.current = { x: event.clientX, y: event.clientY }
    setMode('drag')
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = dragStart.current
    if (start) {
      setOffset({
        x: clamp((start.y - event.clientY) * DRAG_DEGREES_PER_PX, -MAX_TILT_X, MAX_TILT_X),
        y: (event.clientX - start.x) * DRAG_DEGREES_PER_PX,
      })
      return
    }
    if (event.pointerType !== 'mouse' || reduceMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    setMode('hover')
    // Le cote sous la souris s'enfonce, comme si on appuyait dessus.
    setOffset({ x: (0.5 - py) * 2 * HOVER_TILT, y: (px - 0.5) * 2 * HOVER_TILT })
    setPointer({ x: px * 100, y: py * 100 })
  }

  function onPointerUp() {
    if (!dragStart.current) return
    dragStart.current = null
    setHalfTurns((current) => current + Math.round(offset.y / 180))
    rest()
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = KEY_STEPS[event.key]
    if (step === undefined) return
    event.preventDefault()
    setHalfTurns((current) => current + step)
  }

  const transitions: Record<Mode, string> = {
    drag: 'none',
    hover: 'transform 120ms ease-out',
    rest: reduceMotion
      ? 'transform 200ms ease-out'
      : 'transform 700ms cubic-bezier(0.2, 0.8, 0.2, 1)',
  }

  // Lumiere : sous la souris au survol ; en glissant, elle suit l'angle de la carte ; au repos,
  // au centre.
  const lights: Record<Mode, { x: number; y: number }> = {
    hover: pointer,
    drag: {
      x: 50 + 50 * Math.sin((offset.y * Math.PI) / 180),
      y: 50 - (offset.x / MAX_TILT_X) * 50,
    },
    rest: { x: 50, y: 50 },
  }
  const lightTransitions: Record<Mode, string> = {
    drag: 'opacity 200ms',
    hover: 'opacity 200ms, background-position 120ms ease-out',
    rest: 'opacity 400ms, background-position 700ms cubic-bezier(0.2, 0.8, 0.2, 1)',
  }

  return {
    transform: `rotateX(${offset.x}deg) rotateY(${halfTurns * 180 + offset.y}deg)`,
    transition: transitions[mode],
    light: lights[mode],
    isLit: mode !== 'rest',
    lightTransition: lightTransitions[mode],
    isBack: Math.abs(halfTurns) % 2 === 1,
    flip: () => setHalfTurns((current) => current + 1),
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onPointerLeave: () => {
        if (!dragStart.current) rest()
      },
      onKeyDown,
    },
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}
