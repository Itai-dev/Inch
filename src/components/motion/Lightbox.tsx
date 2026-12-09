'use client'

/**
 * One picture filling the phone, nothing else on screen but a small close: opened from the
 * model book, it follows the finger sideways to the next or previous picture (round the book),
 * and closing hands back the picture it ended on so the book can sit on its spread.
 */
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Slide } from './types'

const SLIDE_MS = 320
const EASE = 'cubic-bezier(0.25, 0.8, 0.25, 1)'
const mod = (a: number, n: number) => ((a % n) + n) % n

export function Lightbox({ slides, start, onClose }: { slides: Slide[]; start: number; onClose: (at: number) => void }) {
  const N = slides.length
  const [at, setAt] = useState(start)
  const strip = useRef<HTMLDivElement>(null)
  const drag = useRef({ x: 0, y: 0, dx: 0, on: false, busy: false })

  const place = (dx: number, ms = 0) => {
    const el = strip.current
    if (!el) return
    el.style.transition = ms ? `transform ${ms}ms ${EASE}` : 'none'
    el.style.transform = `translateX(calc(-100vw + ${dx}px))`
  }
  // To the next (d = 1) or previous picture: slide the strip a whole screen over, then re-centre it on the new one.
  const go = (d: number) => {
    if (N < 2 || drag.current.busy) return
    drag.current.busy = true
    place(-d * innerWidth, SLIDE_MS)
    setTimeout(() => {
      setAt((a) => mod(a + d, N))
      place(0)
      drag.current.busy = false
    }, SLIDE_MS)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose(at)
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
      // The book under it doesn't turn or close too.
      e.stopImmediatePropagation()
    }
    addEventListener('keydown', onKey, true)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      removeEventListener('keydown', onKey, true)
      document.body.style.overflow = overflow
    }
  })

  const onDown = (e: React.PointerEvent) => {
    if (drag.current.busy || !e.isPrimary) return
    drag.current = { ...drag.current, x: e.clientX, y: e.clientY, dx: 0, on: true }
  }
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current.on) return
    drag.current.dx = e.clientX - drag.current.x
    if (N > 1) place(drag.current.dx)
  }
  const onUp = () => {
    if (!drag.current.on) return
    drag.current.on = false
    const { dx } = drag.current
    if (Math.abs(dx) > Math.min(80, innerWidth * 0.18) && N > 1) go(dx < 0 ? 1 : -1)
    else place(0, SLIDE_MS)
  }

  if (typeof document === 'undefined') return null
  return createPortal(
    <div
      role="dialog"
      aria-modal
      aria-label={slides[at]?.alt}
      className="fixed inset-0 z-[60] select-none overflow-hidden bg-black"
      style={{ touchAction: 'pinch-zoom' }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <div ref={strip} className="flex h-full" style={{ width: '300vw', transform: 'translateX(-100vw)' }}>
        {[-1, 0, 1].map((d) => {
          const s = slides[mod(at + d, N)]
          return (
            <div key={`${at + d}`} className="grid h-full w-screen shrink-0 place-items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src} alt={d === 0 ? s.alt : ''} draggable={false} className="max-h-full max-w-full object-contain" />
            </div>
          )
        })}
      </div>
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => onClose(at)}
        aria-label="Close"
        className="absolute right-3 p-3 text-white mix-blend-difference"
        style={{ top: 'calc(env(safe-area-inset-top) + 8px)' }}
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
          <path d="M3 3l18 18M21 3L3 21" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      </button>
    </div>,
    document.body,
  )
}
