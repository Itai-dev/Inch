'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRef, type ReactNode } from 'react'

/**
 * A model's card: her picture, and (the children) her name under it, all one link to her page.
 * On a phone a few more of her book are behind the picture, with nothing to say so: a surprise
 * for whoever swipes it sideways (each snaps into place; after the last comes the first again,
 * round and round). On a computer it is the one picture.
 */
export function CardGallery({ href, srcs, alt, sizes, priority, children }: { href: string; srcs: string[]; alt: string; sizes: string; priority?: boolean; children?: ReactNode }) {
  const settle = useRef(0)
  const n = srcs.length
  // The first again after the last, so the swipe goes on round; once it has come to rest there,
  // the strip is quietly set back to the real first.
  const slides = n > 1 ? [...srcs, srcs[0]] : srcs
  return (
    <Link href={href} className="block">
      <div
        className="relative flex aspect-[3/4] snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain bg-line [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [@media(hover:hover)]:overflow-hidden"
        onScroll={(e) => {
          const el = e.currentTarget
          clearTimeout(settle.current)
          settle.current = window.setTimeout(() => {
            if (n > 1 && el.scrollLeft >= n * el.clientWidth - 2) el.scrollTo({ left: 0, behavior: 'instant' })
          }, 140)
        }}
      >
        {slides.map((src, k) => (
          // (Only the first where there is a pointer: the others aren't even loaded.)
          <div key={k} className={`relative h-full w-full shrink-0 snap-start snap-always overflow-hidden ${k ? '[@media(hover:hover)]:hidden' : ''}`}>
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
      {children}
    </Link>
  )
}
