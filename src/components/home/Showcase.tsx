'use client'

/**
 * The shows and campaigns as a row of pictures that travels sideways as you scroll down: the
 * section holds still (sticky) while the page's scroll moves the row from its first picture to its
 * last. Each picture grows as it comes to the middle of the screen and shrinks and fades as it
 * leaves at either side. Under the row, the INCH” ruler: an inch for each picture, the one in the
 * middle lit, a line growing along it with the scroll; click or drag it to go anywhere in the row.
 * With reduced motion the pictures keep one size and the row still follows the scroll.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { rulerTicks, SEG_OVERLAP } from '@/lib/ruler'

export type ShowcaseItem = { src: string; alt: string; caption?: string; wide?: boolean }

const pad = (n: number) => String(n).padStart(2, '0')
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (p: number) => p * p * (3 - 2 * p)
/** Width over height of a picture: an editorial page, or a picture across two. */
const ASPECT = 3 / 4
const ASPECT_WIDE = 3 / 2
/** Room under each picture for its caption (two lines). */
const CAPTION_H = 46

function Arrow({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 64 24" aria-hidden className="block h-[clamp(18px,2.4vw,30px)] w-auto" style={dir === 'left' ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M1 12h60M50 2l11 10-11 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function Showcase({ number, heading, text, brand, items }: { number: number; heading: string; text?: string; brand: string; items: ShowcaseItem[] }) {
  const N = items.length
  const section = useRef<HTMLElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const cards = useRef<(HTMLLIElement | null)[]>([])
  const fill = useRef<HTMLSpanElement>(null)
  // How far the row travels sideways (px), and the scroll it takes to get there (the section's extra height).
  const [travel, setTravel] = useState(0)
  const [current, setCurrent] = useState(0)
  const reduced = useRef(false)

  // Each picture's centre along the row, at rest (before any scaling).
  const centres = useRef<number[]>([])
  const measure = useCallback(() => {
    const vp = viewport.current
    const tr = track.current
    if (!vp || !tr) return
    centres.current = cards.current.map((c) => (c ? c.offsetLeft + c.offsetWidth / 2 : 0))
    const first = centres.current[0] ?? 0
    const last = centres.current[N - 1] ?? 0
    setTravel(Math.max(0, Math.round(last - first)))
  }, [N])

  useLayoutEffect(() => {
    reduced.current = matchMedia('(prefers-reduced-motion: reduce)').matches
    measure()
    const ro = new ResizeObserver(measure)
    if (viewport.current) ro.observe(viewport.current)
    if (track.current) ro.observe(track.current)
    return () => ro.disconnect()
  }, [measure])

  /** Where the scroll is through the section: 0 at the first picture, 1 at the last. */
  const progress = useCallback(() => {
    const s = section.current
    if (!s) return 0
    const r = s.getBoundingClientRect()
    const run = r.height - window.innerHeight
    return run > 0 ? clamp01(-r.top / run) : 0
  }, [])

  // Drawn straight onto the DOM on every scroll (no React render per frame).
  useEffect(() => {
    let frame = 0
    const draw = () => {
      frame = 0
      const vp = viewport.current
      const tr = track.current
      if (!vp || !tr) return
      const p = progress()
      const first = centres.current[0] ?? 0
      // The row's offset: the picture at the scroll's point stands in the middle of the screen.
      const x = vp.clientWidth / 2 - first - p * travel
      tr.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`
      const half = vp.clientWidth / 2
      cards.current.forEach((c, i) => {
        if (!c) return
        const d = Math.abs(centres.current[i] + x - half) / half
        // Full size in the middle third; smaller and fainter towards the edges and past them.
        const away = smooth(clamp01((d - 0.25) / 0.85))
        const pic = c.firstElementChild as HTMLElement | null
        if (pic) pic.style.transform = reduced.current ? '' : `scale(${(1 - 0.22 * away).toFixed(3)})`
        c.style.opacity = reduced.current ? '' : (1 - 0.75 * away).toFixed(3)
      })
      if (fill.current) fill.current.style.transform = `scaleX(${N > 1 ? p : 1})`
      const k = Math.round(p * (N - 1))
      setCurrent((c) => (c === k ? c : k))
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
  }, [travel, N, progress])

  /** Scrolls the page to the picture `k` (a fraction between pictures while dragging). */
  const goTo = useCallback(
    (k: number, instant = false) => {
      const s = section.current
      if (!s || N < 2) return
      const run = s.offsetHeight - window.innerHeight
      const top = s.getBoundingClientRect().top + window.scrollY + (clamp01(k / (N - 1)) * run)
      window.scrollTo({ top, behavior: instant || reduced.current ? 'instant' : 'smooth' })
    },
    [N],
  )

  // The ruler: click an inch, or hold and drag along it.
  const ruler = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const at = (clientX: number) => {
    const r = ruler.current?.getBoundingClientRect()
    if (!r) return 0
    return clamp01((clientX - r.left) / r.width) * N - 0.5
  }

  if (!N) return null
  return (
    <section
      ref={section}
      data-showcase
      aria-label={`${pad(number)} ${heading}`}
      aria-roledescription="carousel"
      className="relative"
      // The row's travel, as extra scroll under the held screen.
      style={{ height: `calc(100dvh + ${travel}px)` }}
    >
      <div className="sticky top-0 flex h-dvh flex-col justify-center gap-[clamp(18px,3.2vh,40px)] overflow-hidden py-[clamp(24px,5vh,56px)]">
        <header className="flex flex-col gap-2 px-gutter md:flex-row md:items-end md:justify-between md:gap-10">
          <div>
            <p className="label text-muted">
              {brand} — {pad(number)}
            </p>
            <h2 className="wordmark mt-2 text-[clamp(30px,4.4vw,72px)] uppercase leading-[0.85]">{heading}</h2>
          </div>
          {text && <p className="max-w-[46ch] text-[clamp(13px,1.1vw,17px)] leading-[1.35] text-muted [text-wrap:pretty] md:text-right">{text}</p>}
        </header>

        {/* The row: each picture as tall as the screen allows, its caption under it. */}
        <div ref={viewport} className="relative min-h-0 w-full flex-1">
          <ul ref={track} className="absolute inset-y-0 left-0 flex items-stretch gap-[clamp(14px,2vw,36px)] will-change-transform">
            {items.map((it, i) => (
              <li
                key={i}
                ref={(n) => {
                  cards.current[i] = n
                }}
                aria-current={i === current || undefined}
                className="flex h-full shrink-0 flex-col"
              >
                <figure className="m-0 flex h-full flex-col origin-center will-change-transform">
                  {/* As tall as the row less the caption's room; as wide as its shape makes it. */}
                  <div className="shrink-0 self-start overflow-hidden bg-line" style={{ height: `calc(100% - ${CAPTION_H}px)`, aspectRatio: it.wide ? ASPECT_WIDE : ASPECT }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.src} alt={it.alt} loading={i < 4 ? 'eager' : 'lazy'} draggable={false} className="block size-full object-cover" />
                  </div>
                  <figcaption className="shrink-0 pt-2 text-[clamp(10px,0.8vw,12px)] uppercase leading-[1.35] tracking-[0.14em]" style={{ height: CAPTION_H, width: 0, minWidth: '100%' }}>
                    {it.caption && <span className="line-clamp-2">{it.caption}</span>}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>

        {/* Back | the INCH” ruler, an inch a picture, the line growing along it | on. */}
        {N > 1 && (
          <div className="flex items-end justify-center gap-[clamp(10px,3vw,40px)] px-gutter">
            <button type="button" aria-label="Previous" onClick={() => goTo(current - 1)} disabled={current === 0} className="p-2 transition-[opacity,transform] duration-200 enabled:hover:-translate-x-1 disabled:opacity-15">
              <Arrow dir="left" />
            </button>
            <div
              ref={ruler}
              aria-hidden
              data-cursor="grab"
              className="relative w-[min(100%,calc(var(--n)*72px))] touch-none select-none pb-1"
              style={{ '--n': N } as React.CSSProperties}
              onPointerDown={(e) => {
                dragging.current = true
                e.currentTarget.setPointerCapture(e.pointerId)
                goTo(at(e.clientX), true)
              }}
              onPointerMove={(e) => dragging.current && goTo(at(e.clientX), true)}
              onPointerUp={() => (dragging.current = false)}
              onPointerCancel={() => (dragging.current = false)}
            >
              <div className="flex">
                {items.map((_, i) => (
                  <span key={i} className="block min-w-0 flex-1">
                    <span
                      className="block text-center text-[clamp(11px,1vw,15px)] font-extrabold leading-none tabular-nums transition-opacity duration-300"
                      style={{ opacity: i === current ? 1 : 0.3 }}
                    >
                      {pad(i + 1)}
                    </span>
                    <span className="mt-1 block h-[14px]" style={{ ...rulerTicks(14, 9), width: `calc(100% + ${SEG_OVERLAP})` }} />
                  </span>
                ))}
              </div>
              {/* The line that grows along the ruler as the row goes by. */}
              <span aria-hidden className="absolute inset-x-0 bottom-0 block h-[2px] bg-line" />
              <span ref={fill} aria-hidden className="absolute inset-x-0 bottom-0 block h-[2px] origin-left bg-fg" style={{ transform: 'scaleX(0)' }} />
            </div>
            <button type="button" aria-label="Next" onClick={() => goTo(current + 1)} disabled={current === N - 1} className="p-2 transition-[opacity,transform] duration-200 enabled:hover:translate-x-1 disabled:opacity-15">
              <Arrow dir="right" />
            </button>
            <span aria-live="polite" className="sr-only">
              {pad(current + 1)} of {pad(N)}
              {items[current]?.caption ? `: ${items[current].caption}` : ''}
            </span>
          </div>
        )}
      </div>
    </section>
  )
}
