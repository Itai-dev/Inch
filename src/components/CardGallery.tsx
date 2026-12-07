'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState, type ReactNode } from 'react'

const arrowCls =
  'pointer-events-auto grid size-8 place-items-center rounded-full border border-white/70 bg-white/60 backdrop-blur transition-opacity hover:bg-white/85'

/**
 * A model's card: her picture with a few more of her book behind it, and (the children) her name
 * under it, all one link to her page. The pictures change only when asked to: swiped sideways on
 * a phone (each snaps into place), on a computer by the two arrows that show over the picture
 * while the pointer is on the card (never by the pointer just passing). Small marks under the
 * picture show which one is up. One picture: just the picture.
 */
export function CardGallery({ href, srcs, alt, sizes, priority, children }: { href: string; srcs: string[]; alt: string; sizes: string; priority?: boolean; children?: ReactNode }) {
  const track = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const n = srcs.length
  // The next (or the one before), round and round.
  const go = (d: number) => {
    const el = track.current
    if (!el) return
    el.scrollTo({ left: ((at + d + n) % n) * el.clientWidth, behavior: 'smooth' })
  }
  return (
    <>
      <Link href={href} className="block">
        <div
          ref={track}
          className="relative flex aspect-[3/4] snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain bg-line [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onScroll={(e) => {
            const el = e.currentTarget
            const k = Math.round(el.scrollLeft / Math.max(1, el.clientWidth))
            if (k !== at) setAt(k)
          }}
        >
          {srcs.map((src, k) => (
            <div key={src} className="relative h-full w-full shrink-0 snap-start snap-always overflow-hidden">
              <Image
                src={src}
                alt={k === 0 ? alt : ''}
                fill
                sizes={sizes}
                priority={priority && k === 0}
                draggable={false}
                className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,0.8,0.25,1)] group-hover:scale-[1.03]"
              />
            </div>
          ))}
        </div>
        {/* (Kept, empty, under a single picture too: the names along a row stay level.) */}
        <span aria-hidden className="mt-2 flex h-[5px] justify-center gap-[5px]">
          {n > 1 &&
            srcs.map((src, k) => <span key={src} className={`block size-[5px] transition-colors duration-300 ${k === at ? 'bg-fg' : 'bg-fg/20'}`} />)}
        </span>
        {children}
      </Link>
      {/* The arrows, over the picture's two sides (outside the link: they change the picture, not the page).
          Only where there is a pointer to hover with; a phone swipes. */}
      {n > 1 && (
        <div className="pointer-events-none absolute inset-x-0 top-0 hidden aspect-[3/4] items-center justify-between px-2 opacity-0 transition-opacity duration-200 focus-within:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:flex">
          <button type="button" onClick={() => go(-1)} aria-label={`Previous picture of ${alt}`} className={arrowCls}>
            <svg viewBox="0 0 24 24" aria-hidden className="size-3.5">
              <path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" strokeWidth="2.4" />
            </svg>
          </button>
          <button type="button" onClick={() => go(1)} aria-label={`Next picture of ${alt}`} className={arrowCls}>
            <svg viewBox="0 0 24 24" aria-hidden className="size-3.5">
              <path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="2.4" />
            </svg>
          </button>
        </div>
      )}
    </>
  )
}
