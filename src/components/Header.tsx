import { boardHome, boardLinks, loadBoards } from '@/lib/boards'
import { DEMO_CONTACT } from '@/lib/copy'
import { singletonId, sitePath, SITES, type Site } from '@/lib/sites'
import { sanityFetch } from '@/sanity/lib/client'
import { SITE_SETTINGS_QUERY } from '@/sanity/lib/queries'
import type { SiteSettings } from '@/sanity/lib/types'
import { Logo } from './brand/Logo'
import { HomeLink } from './HomeLink'
import { MobileMenu } from './MobileMenu'
import { ModelsMenu } from './ModelsMenu'
import { SelectionCount } from './selection/SelectionCount'
import { NavLink } from './NavLink'

/**
 * Header (Figma "INCH” Brand" › hero › artboard 36). Sizes are the 1920px artboard
 * scaled with the viewport: menu Archivo Bold caps / width 80 / -2% tracking at 0.8 × the
 * artboard's 32px, 40px from the top, 46px from the sides, menu top-aligned with the logo.
 * The other site's box lives in the bottom-left corner instead, on both sites (SiteSwitch). Keep HEADER_* in QuoteVideoHero in sync.
 * No background: white + difference blend, so it inverts against whatever is behind it.
 * On phones the links fold into MENU (MobileMenu).
 */
export async function Header({ site }: { site: Site }) {
  const s = SITES[site]
  const [settings, boards] = await Promise.all([
    sanityFetch<SiteSettings | null>(SITE_SETTINGS_QUERY, { id: singletonId('siteSettings', site) }, null, ['siteSettings']),
    loadBoards(site),
  ])
  // More than one board (categories): MODELS opens the list of them.
  const links = boardLinks(site, boards)
  return (
    <header
      data-site-header
      className="sticky top-0 z-40 flex items-center justify-between px-gutter pb-4 pt-[clamp(12px,2.1vw,40px)] text-paper mix-blend-difference"
    >
      <HomeLink href={sitePath(site)} label={`${s.brand} home`}>
        <Logo division={s.division} className="text-[48px] md:text-[70px]" />
      </HomeLink>
      <nav
        className="flex items-center gap-[var(--nav-gap)] text-[clamp(13px,3.4vw,15px)] font-bold min-[600px]:text-[21px] md:text-[clamp(12px,1.333vw,25.6px)] uppercase leading-none [--nav-gap:1.65em]"
        style={{ fontStretch: '80%' }}
      >
        {links.length > 1 ? <ModelsMenu boards={links} className="hidden md:inline" /> : <NavLink href={sitePath(site, '/models')} className="hidden md:inline">Models</NavLink>}
        <NavLink href={sitePath(site, '/apply')} className="hidden md:inline">Apply</NavLink>
        <NavLink href={sitePath(site, '/contact')} className="hidden md:inline">Contact</NavLink>
        <SelectionCount className="hidden md:inline" />
        <MobileMenu site={site} modelsHref={boardHome(site, boards)} boards={links.length > 1 ? links : []} email={settings?.email || DEMO_CONTACT.email} instagram={settings?.instagram || DEMO_CONTACT.instagram} />
      </nav>
    </header>
  )
}
