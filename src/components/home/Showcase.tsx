'use client'

/**
 * The shows and campaigns as a row of pictures that slides sideways, run as the model book is:
 * the same slide (700 ms, the hero's soft ease), the same ruler from the hero under it, the same
 * ways to move (a swipe, a sideways scroll on a trackpad, either half of the row, the arrow keys
 * while it has focus, a number on the ruler). The row goes round and round, as the ruler does.
 * The picture in the middle is full size; the ones beside it a little smaller and fainter, close
 * enough to show there is more. Coming into view, the row slides in from the side with the scroll.
 * With reduced motion everything simply changes place.
 */
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { Ruler } from '@/components/motion/Ruler'

/** `ratio`: the photo's own width over height, so it shows whole (from the Studio's file; else a page or a spread). */
export type ShowcaseItem = { src: string; alt: string; caption?: string; wide?: boolean; ratio?: number }

const SLIDE_MS = 700
const EASE = 'cubic-bezier(0.45, 0, 0.25, 1)' // the hero's soft ease in-out, as the model book
const GAP = 6 // between pictures: close, so the ones either side show plainly
const WHEEL_LOCK_MS = 650
/** Width over height when a photo's own isn't known: an editorial page, or a picture across two. */
const ASPECT = 3 / 4
const ASPECT_WIDE = 3 / 2
/** The widest a picture may be, as a share of the row: a wide photo gets smaller, never cut. */
const MAX_W = { phone: 0.86, wide: 0.7 }
/** Room under each picture for its credit (two lines). */
const CAPTION_H = 40
const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`)
const mod = (a: number, n: number) => ((a % n) + n) % n
/** How the pictures shrink and fade, by how many places they are from the middle one. */
const SCALE = [1, 0.92, 0.86]
const FADE = [1, 0.75, 0.45]
const at = (list: number[], d: number) => list[Math.min(list.length - 1, Math.abs(d))]

export function Showcase({ title, text, items }: { title: string; text?: string; items: ShowcaseItem[] }) {
  const N = items.length
  const reduced = useReducedMotion()
  // Unbounded, so the row (and the ruler) always slides the short way round.
  const [cur, setCur] = useState(0)
  const stageRef = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState({ w: 1440, h: 600 })
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setStage({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // The entrance: from a good part of the screen to the right while the row comes up from the foot
  // of the screen, to its place once it is a little past halfway up. Drawn straight onto the DOM.
  const entry = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = entry.current
    const st = stageRef.current
    if (!el || !st) return
    if (reduced) {
      el.style.transform = ''
      return
    }
    let frame = 0
    const draw = () => {
      frame = 0
      const r = st.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.6)))
      const e = 1 - Math.pow(1 - p, 3)
      el.style.transform = e >= 1 ? '' : `translate3d(${((1 - e) * r.width * 0.45).toFixed(1)}px, 0, 0)`
    }
    const on = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    draw()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', on)
      removeEventListener('resize', on)
    }
  }, [reduced, N])

  const wheelLock = useRef(false)
  const swipe = useRef({ x: 0, y: 0, on: false, moved: false })
  if (!N) return null

  // Each picture whole, at its own shape: as tall as the stage allows, and no wider than the row
  // allows (then less tall). Where each starts along one round of the row.
  const picH = Math.max(0, stage.h - CAPTION_H)
  const maxW = stage.w * (stage.w < 640 ? MAX_W.phone : MAX_W.wide)
  const ratios = items.map((it) => it.ratio || (it.wide ? ASPECT_WIDE : ASPECT))
  const widths = ratios.map((r) => Math.min(picH * r, maxW))
  const heights = widths.map((w, i) => w / ratios[i])
  const starts: number[] = []
  let x = 0
  for (const w of widths) {
    starts.push(x)
    x += w + GAP
  }
  const round = x
  const left = (k: number) => Math.floor(k / N) * round + starts[mod(k, N)]
  const centre = (k: number) => left(k) + widths[mod(k, N)] / 2
  // Enough pictures either side of the middle one to fill the stage, plus one sliding in.
  const R = Math.max(2, Math.ceil(stage.w / 2 / Math.max(1, Math.min(...widths) + GAP)) + 1)
  const ks = Array.from({ length: 2 * R + 1 }, (_, j) => cur - R + j)

  const step = (d: number) => N > 1 && setCur((c) => c + d)
  const onWheel = (e: React.WheelEvent) => {
    // Only a sideways scroll moves the row: an up or down one scrolls the page past it.
    if (wheelLock.current || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return
    wheelLock.current = true
    step(e.deltaX > 0 ? 1 : -1)
    setTimeout(() => (wheelLock.current = false), WHEEL_LOCK_MS)
  }
  const onDown = (e: React.PointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY, on: true, moved: false }
  }
  const onUp = (e: React.PointerEvent) => {
    if (!swipe.current.on) return
    swipe.current.on = false
    const dx = e.clientX - swipe.current.x
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - swipe.current.y)) {
      swipe.current.moved = true
      step(dx < 0 ? 1 : -1)
    }
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') step(1)
    if (e.key === 'ArrowLeft') step(-1)
  }

  const anim = reduced ? 'none' : `transform ${SLIDE_MS}ms ${EASE}, opacity ${SLIDE_MS}ms ${EASE}`
  const shown = items[mod(cur, N)]
  const small = stage.w < 640

  return (
    <section data-showcase aria-label={title || 'Shows and campaigns'} aria-roledescription="carousel" className="flex flex-col gap-[clamp(14px,2.2vh,28px)] pb-[clamp(28px,5vh,56px)] pt-[clamp(48px,10vh,120px)]">
      {/* The section's name and a line under it, quiet: as the small labels elsewhere. */}
      {(title || text) && (
        <header className="flex flex-col items-center gap-2 px-gutter text-center">
          {title && <h2 className="label text-muted">{title}</h2>}
          {text && <p className="max-w-[52ch] whitespace-pre-line text-[clamp(13px,1vw,15px)] leading-[1.4] text-muted [text-wrap:pretty]">{text}</p>}
        </header>
      )}

      <div
        ref={stageRef}
        tabIndex={0}
        aria-label={title || 'Shows and campaigns'}
        onKeyDown={onKey}
        className="relative h-[min(62svh,98vw)] select-none overflow-hidden outline-offset-[-3px]"
        onWheel={onWheel}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={() => (swipe.current.on = false)}
        style={{ touchAction: 'pan-y' }}
      >
        {/* Coming into view, the whole row slides in from the right with the scroll, so it reads as sideways. */}
        <div ref={entry} className="absolute inset-0 will-change-transform">
        {/* The row, moved so the current picture stands in the middle. */}
        <div className="absolute inset-y-0 left-1/2" style={{ transform: `translateX(${-centre(cur)}px)`, transition: reduced ? 'none' : `transform ${SLIDE_MS}ms ${EASE}` }}>
          {ks.map((k) => {
            const i = mod(k, N)
            const it = items[i]
            const d = k - cur
            return (
              <figure
                key={k}
                aria-hidden={d !== 0}
                className="absolute top-0 m-0 origin-[50%_45%]"
                style={{ left: left(k), width: widths[i], transform: `scale(${at(SCALE, d)})`, opacity: at(FADE, d), transition: anim }}
              >
                {/* The whole photo, uncut; a shorter one (a wide photo) sits in the middle of the row's height. */}
                <div style={{ height: heights[i], marginTop: (picH - heights[i]) / 2 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={it.src} alt={d === 0 ? it.alt : ''} draggable={false} loading={Math.abs(d) <= 2 ? 'eager' : 'lazy'} className="block size-full object-contain" />
                </div>
                {/* The credit, as the model book sets it under a picture on a phone. */}
                <figcaption
                  className="line-clamp-2 break-words pt-1.5 text-[10px] uppercase leading-[1.35] tracking-[0.14em] text-muted"
                  style={{ opacity: d === 0 ? 1 : 0, transition: reduced ? 'none' : `opacity ${SLIDE_MS}ms ${EASE}` }}
                >
                  {it.caption}
                </figcaption>
              </figure>
            )
          })}
        </div>
        </div>
        {/* Either half of the row: back / on. */}
        <button type="button" tabIndex={-1} aria-hidden data-cursor="grab" className="absolute inset-y-0 left-0 w-1/2 outline-none" onClick={() => !swipe.current.moved && step(-1)} />
        <button type="button" tabIndex={-1} aria-hidden data-cursor="grab" className="absolute inset-y-0 right-0 w-1/2 outline-none" onClick={() => !swipe.current.moved && step(1)} />
        <p className="sr-only" aria-live="polite">
          {pad2(mod(cur, N) + 1)} of {pad2(N)}: {shown.caption || shown.alt}
        </p>
      </div>

      {/* The ruler from the hero and the model book, across the full width. */}
      {N > 1 && (
        <>
          <Ruler count={N} pos={cur} active={[mod(cur, N)]} onSelect={(k) => setCur(k)} reduced={reduced} segW={small ? 40 : 48} fontPx={small ? 13 : 14} tickH={small ? 16 : 18} minors={9} duration={SLIDE_MS} easing={EASE} />
          <div className="sr-only">
            <button type="button" onClick={() => step(-1)}>Previous</button>
            <button type="button" onClick={() => step(1)}>Next</button>
          </div>
        </>
      )}
    </section>
  )
}
