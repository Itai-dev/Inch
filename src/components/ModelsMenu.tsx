'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { NavLabel } from './NavLabel'

/**
 * MODELS in the header, where the site has more than one board: a press opens a small list of
 * them under the word (All, when the site has it, then each category). The list is drawn on the
 * page itself rather than in the header, which blends with what is behind it.
 */
export function ModelsMenu({ boards, className = '' }: { boards: { text: string; href: string }[]; className?: string }) {
  // INCH” pages are rewritten to /inch/… internally (src/proxy.ts); compare public paths.
  const path = usePathname().replace(/^\/inch(?=\/|$)/, '') || '/'
  const current = boards.some((b) => path === b.href || path.startsWith(`${b.href}/`))
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  // (Open on the page it was opened on: arriving at another page closes it.)
  const [opened, setAt] = useState<{ left: number; top: number; path: string } | null>(null)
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
    return () => {
      removeEventListener('pointerdown', away)
      removeEventListener('keydown', key)
      removeEventListener('resize', close)
    }
  }, [open])

  const toggle = () => {
    if (open) return setAt(null)
    const r = btn.current!.getBoundingClientRect()
    setAt({ left: r.left, top: r.bottom, path })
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
            className="menu-drop fixed z-[60] -ml-[0.95em] mt-[0.9em] flex min-w-[9em] flex-col border border-fg bg-bg py-[0.35em] text-[clamp(12px,1.05vw,19px)] font-bold uppercase leading-none text-fg"
            style={{ left: at.left, top: at.top, fontStretch: '80%' }}
          >
            {boards.map((b) => (
              <Link
                key={b.href}
                href={b.href}
                role="menuitem"
                onClick={() => setAt(null)}
                aria-current={path === b.href ? 'page' : undefined}
                className="whitespace-nowrap px-[0.95em] py-[0.6em] hover:bg-fg hover:text-bg aria-[current=page]:underline aria-[current=page]:underline-offset-[0.25em]"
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
