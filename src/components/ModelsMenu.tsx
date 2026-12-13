'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { NavLabel } from './NavLabel'

/**
 * MODELS in the header, where the site has more than one board: a press opens a small list of
 * them under the word (All, when the site has it, then each category). No box: the words alone,
 * inverted against whatever is behind them, as the logo and the menu are.
 */
export function ModelsMenu({ boards, className = '' }: { boards: { text: string; href: string }[]; className?: string }) {
  // INCH” pages are rewritten to /inch/… internally (src/proxy.ts); compare public paths.
  const path = usePathname().replace(/^\/inch(?=\/|$)/, '') || '/'
  const current = boards.some((b) => path === b.href || path.startsWith(`${b.href}/`))
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  // (Open on the page it was opened on: arriving at another page closes it.)
  const [opened, setAt] = useState<{ left: number; top: number; path: string; blend: string } | null>(null)
  const at = opened?.path === path ? opened : null
  const open = !!at

  // Closed by a press anywhere else, Escape and a resize.
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => !panel.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node) && setAt(null)
    const key = (e: KeyboardEvent) => e.key === 'Escape' && (setAt(null), btn.current?.focus())
    const close = () => setAt(null)
    addEventListener('pointerdown', away)
    addEventListener('keydown', key)
    addEventListener('resize', close)
    // Scrolling on while it is open: it follows the header (plain white over the home page's video,
    // inverted from the first scroll on), so it reads on the video and on the white page alike.
    const follow = () => {
      const header = btn.current?.closest('header')
      const el = panel.current
      if (header && el) el.style.mixBlendMode = getComputedStyle(header).mixBlendMode
    }
    addEventListener('scroll', follow, { passive: true })
    return () => {
      removeEventListener('scroll', follow)
      removeEventListener('pointerdown', away)
      removeEventListener('keydown', key)
      removeEventListener('resize', close)
    }
  }, [open])

  const toggle = () => {
    if (open) return setAt(null)
    const r = btn.current!.getBoundingClientRect()
    // (Drawn as the header is just now: plain white at the top of the home page's video, else inverted.)
    const blend = getComputedStyle(btn.current!.closest('header') ?? btn.current!).mixBlendMode
    setAt({ left: r.left, top: r.bottom, path, blend })
  }

  return (
    <>
      <button ref={btn} type="button" onClick={toggle} aria-haspopup="menu" aria-expanded={open} aria-current={current ? 'page' : undefined} className={`nav-item uppercase ${className}`}>
        <NavLabel>Models</NavLabel>
      </button>
      {at &&
        createPortal(
          <div
            ref={panel}
            role="menu"
            aria-label="Models"
            className="menu-drop fixed z-[60] mt-[0.7em] flex flex-col gap-[0.15em] text-[clamp(12px,1.05vw,19px)] font-bold uppercase leading-none text-paper"
            style={{ left: at.left, top: at.top, fontStretch: '80%', mixBlendMode: at.blend as React.CSSProperties['mixBlendMode'] }}
          >
            {boards.map((b) => (
              <Link
                key={b.href}
                href={b.href}
                role="menuitem"
                onClick={() => setAt(null)}
                aria-current={path === b.href ? 'page' : undefined}
                className="ink-line self-start whitespace-nowrap py-[0.45em]"
              >
                {b.text}
              </Link>
            ))}
          </div>,
          document.body,
        )}
    </>
  )
}
