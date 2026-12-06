'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'

/**
 * A model's card picture, with a few more of her book behind it: swiped sideways on a phone (each
 * picture snaps into place), on a computer chosen by where the pointer is across it (left third
 * the first, and so on); it goes back to the first when the pointer leaves. Small marks under it
 * show which one is up. One picture: just the picture.
 */
export function CardGallery({ srcs, alt, sizes, priority }: { srcs: string[]; alt: string; sizes: string; priority?: boolean }) {
  const track = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const n = srcs.length
  const show = (k: number, smooth = false) => {
    const el = track.current
    if (!el || k === at) return
    el.scrollTo({ left: k * el.clientWidth, behavior: smooth ? 'smooth' : 'instant' })
  }
  return (
    <>
      <div
        ref={track}
        className="relative flex aspect-[3/4] snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain bg-line [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onScroll={(e) => {
          const el = e.currentTarget
          const k = Math.round(el.scrollLeft / Math.max(1, el.clientWidth))
          if (k !== at) setAt(k)
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse' || n < 2) return
          const r = e.currentTarget.getBoundingClientRect()
          show(Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * n))))
        }}
        onPointerLeave={(e) => e.pointerType === 'mouse' && show(0, true)}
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
    </>
  )
}
