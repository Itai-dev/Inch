'use client'

/**
 * The menu on phones: a MENU word in the header (and the selection, once there is one) opens the
 * whole menu over the page, black, the links large and typing in one after another as the
 * header's do; below them the other site's box and how to reach the agency. Closes with the
 * button, Escape or any link.
 */
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Fragment, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { sitePath, SITES, type Site } from '@/lib/sites'
import { DotBox, Logo } from './brand/Logo'
import { NavLabel } from './NavLabel'
import { useSelection } from './selection/SelectionProvider'
import { useFitWidth } from './SiteSwitch'
import { SiteSwitchLink } from './SiteSwitchLink'

const narrow = { fontStretch: '80%' } as const

export function MobileMenu({
  site,
  modelsHref,
  boards,
  email,
  instagram,
}: {
  site: Site
  /** Where Models leads: the main board, or the first category of a site without one. */
  modelsHref: string
  /** The site's boards (All and the categories), listed small under Models; empty when there is only one. */
  boards: { text: string; href: string }[]
  email: string
  instagram: string
}) {
  const [open, setMenuOpen] = useState(false)
  // The boards under Models: shown once Models is pressed, folded again whenever the menu closes.
  const [showBoards, setShowBoards] = useState(false)
  const setOpen = (v: boolean) => {
    setMenuOpen(v)
    if (!v) setShowBoards(false)
  }
  const [forLabel, forBox] = useFitWidth<HTMLSpanElement, HTMLSpanElement>(open)
  const { items, setOpen: openSelection } = useSelection()
  const path = usePathname().replace(/^\/inch(?=\/|$)/, '') || '/'
  const s = SITES[site]
  const other: Site = site === 'dot' ? 'inch' : 'dot'

  // Phones: the header steps aside once the footer reaches it (the footer has the logo and links).
  useEffect(() => {
    const root = document.documentElement
    let raf = 0
    const read = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const footer = document.querySelector('body footer')
        root.toggleAttribute('data-at-footer', !!footer && footer.getBoundingClientRect().top < 72)
      })
    }
    read()
    addEventListener('scroll', read, { passive: true })
    addEventListener('resize', read)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', read)
      removeEventListener('resize', read)
      root.removeAttribute('data-at-footer')
    }
  }, [path])

  // While open: no scrolling behind, and Escape closes.
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const was = root.style.overflow
    root.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', onKey)
    return () => {
      root.style.overflow = was
      removeEventListener('keydown', onKey)
    }
  }, [open])

  const links: { text: string; href: string; base?: string }[] = [
    { text: 'Models', href: modelsHref, base: sitePath(site, '/models') },
    { text: 'Apply', href: sitePath(site, '/apply') },
    { text: 'Contact', href: sitePath(site, '/contact') },
  ]
  // Typed in left to right; the clip leaves room round the letters, so none is cut once in (Safari draws past the box).
  // Once typed in, nothing clips the word any more (backwards, not both): Safari can draw a wide
  // word a little past its own box, which a held clip would cut off.
  const type = (k: number) => ({ animation: `menu-type 0.45s steps(6) ${120 + k * 70}ms backwards` })

  return (
    <>
      {items.length > 0 && (
        <button type="button" onClick={() => openSelection(true)} className="nav-item uppercase md:hidden" aria-label="Open selection">
          <NavLabel>Selection ({items.length})</NavLabel>
        </button>
      )}
      <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-haspopup="dialog" className="nav-item -my-3 py-3 uppercase md:hidden">
        <NavLabel>Menu</NavLabel>
      </button>

      {open &&
        createPortal(
          <div role="dialog" aria-modal="true" aria-label="Menu" className="mobile-menu fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-ink text-paper md:hidden">
            {/* The header's own row: the logo where it was, and close where MENU was. */}
            <div className="flex shrink-0 items-center justify-between px-gutter pb-4 pt-[clamp(12px,2.1vw,40px)]">
              <Link href={sitePath(site)} onClick={() => setOpen(false)} aria-label={`${s.brand} home`}>
                <Logo division={s.division} className="text-[48px]" />
              </Link>
              <button type="button" onClick={() => setOpen(false)} className="-my-3 py-3 text-[clamp(12px,3.4vw,15px)] font-bold uppercase leading-none" style={narrow}>
                Close
              </button>
            </div>

            <nav className="flex flex-1 flex-col justify-center gap-[clamp(4px,1.2vh,12px)] px-gutter py-10" aria-label="Main">
              {links.map((l, k) => {
                const at = l.base ?? l.href
                return (
                  <Fragment key={l.href}>
                    {/* Models, where there are boards: a press shows them, small, under it. */}
                    {l.base && boards.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => setShowBoards((v) => !v)}
                        aria-expanded={showBoards}
                        aria-current={path === at || path.startsWith(`${at}/`) ? 'page' : undefined}
                        className="wordmark self-start text-left text-[clamp(44px,15vw,88px)] uppercase leading-[1] aria-[current=page]:opacity-40"
                        style={type(k)}
                      >
                        {l.text}
                      </button>
                    ) : (
                      <Link
                        href={l.href}
                        onClick={() => setOpen(false)}
                        aria-current={path === at || path.startsWith(`${at}/`) ? 'page' : undefined}
                        className="wordmark self-start text-[clamp(44px,15vw,88px)] uppercase leading-[1] aria-[current=page]:opacity-40"
                        style={type(k)}
                      >
                        {l.text}
                      </Link>
                    )}
                    {l.base && boards.length > 0 && showBoards && (
                      <span className="menu-boards mb-2 mt-1 flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-bold uppercase leading-none" style={narrow}>
                        {boards.map((b) => (
                          <Link key={b.href} href={b.href} onClick={() => setOpen(false)} aria-current={path === b.href ? 'page' : undefined} className="py-1 aria-[current=page]:opacity-40">
                            {b.text}
                          </Link>
                        ))}
                      </span>
                    )}
                  </Fragment>
                )
              })}
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  openSelection(true)
                }}
                className="wordmark self-start text-left text-[clamp(44px,15vw,88px)] uppercase leading-[1]"
                style={type(links.length)}
              >
                Selection<sup className="ml-[0.08em] align-[0.9em] text-[0.36em] tabular-nums">({items.length})</sup>
              </button>
            </nav>

            {/* The other site, and how to reach the agency. */}
            <div className="flex shrink-0 flex-col gap-6 px-gutter pb-[max(28px,env(safe-area-inset-bottom))]" style={type(links.length + 1)}>
              {/* INCH”: DOT.'s box, "Men division" above it as wide as the box. DOT.: INCH”'s box, larger, on its own. */}
              {other === 'dot' ? (
                <SiteSwitchLink href={sitePath('dot')} toInch={false} label="DOT. — Men" className="flex flex-col items-start gap-2 self-start text-[30px]">
                  <span ref={forLabel} className="whitespace-nowrap font-bold uppercase leading-none" style={narrow}>
                    Men division
                  </span>
                  <span ref={forBox} className="block">
                    <DotBox />
                  </span>
                </SiteSwitchLink>
              ) : (
                <SiteSwitchLink href={sitePath('inch')} toInch label="INCH” — Women" className="flex items-center self-start bg-paper pb-[0.16em] pl-[0.18em] pr-[0.16em] pt-[0.16em] text-[44px] text-ink">
                  <Logo division="women" className="text-[1em] [&_svg]:!h-[0.74em]" />
                </SiteSwitchLink>
              )}
              <div className="flex flex-col gap-1 text-[16px]">
                <a href={`mailto:${email}`} className="font-bold">{email}</a>
                <a href={instagram} target="_blank" rel="noreferrer" className="text-paper/60">
                  {instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//, '@').replace(/\/$/, '')}
                </a>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
