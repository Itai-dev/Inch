import { singletonId, sitePath, SITES, type Site } from '@/lib/sites'
import { sanityFetch } from '@/sanity/lib/client'
import { BOARDS_QUERY } from '@/sanity/lib/queries'
import type { Boards } from '@/sanity/lib/types'

/** The site's boards: its categories in order, and whether it has a main board (All). */
export const loadBoards = (site: Site) =>
  sanityFetch<Boards>(BOARDS_QUERY, { id: singletonId('siteSettings', site), division: SITES[site].division }, { noMain: false, categories: [] }, ['category', 'siteSettings'])

/** The boards as the menu lists them: All first (when the site has it), then each category. */
export const boardLinks = (site: Site, b: Boards) => [
  ...(b.noMain && b.categories.length ? [] : [{ text: 'All', href: sitePath(site, '/models') }]),
  ...b.categories.map((c) => ({ text: c.title, href: sitePath(site, `/models/${c.slug}`) })),
]

/** Where MODELS leads: the main board, or (a site without one) its first category. */
export const boardHome = (site: Site, b: Boards) => (b.noMain && b.categories.length ? sitePath(site, `/models/${b.categories[0].slug}`) : sitePath(site, '/models'))
