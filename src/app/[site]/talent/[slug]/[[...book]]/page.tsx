import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { ModelSheet, type Book } from '@/components/ModelSheet'
import { decodeSlug, singletonId, sitePath, SITES, talentPath, type Site } from '@/lib/sites'
import { imageSlides } from '@/lib/slides'
import { sanityFetch } from '@/sanity/lib/client'
import { urlFor } from '@/sanity/lib/image'
import { BOARD_LINES_QUERY, TALENT_QUERY } from '@/sanity/lib/queries'
import type { BoardLines, Talent } from '@/sanity/lib/types'

/** Each book has its own URL so bookers can send exactly the right one. (Polaroids aren't on the site: the agency sends them from the Studio.) */
const BOOKS = [{ segment: '', field: 'portfolio', title: 'Modelbook', view: 'book' }] as const

// Route params arrive URL-encoded ("SUN%20MIZRAHI"), so a slug typed with a space or an accent still has to match.
// Only this site's models: a DOT. model has no page on INCH” (and the other way round).
const load = async (site: Site, raw: string) => {
  const slug = decodeSlug(raw)
  return sanityFetch<Talent | null>(TALENT_QUERY, { slug, division: SITES[site].division }, null, ['talent'])
}

// Only the books she has pictures in.
const booksFor = (t: Talent): Book[] =>
  BOOKS.map((b) => ({ segment: b.segment, title: b.title, view: b.view, slides: imageSlides(t[b.field] ?? [], t.name) })).filter((b) => b.slides.length)

const tabsFor = (t: Talent) => [...booksFor(t), ...(t.bio ? [{ segment: 'bio', title: 'Bio' }] : [])]

export async function generateMetadata({ params }: PageProps<'/[site]/talent/[slug]/[[...book]]'>): Promise<Metadata> {
  const { site, slug, book } = await params
  const t = await load(site as Site, slug)
  if (!t) return {}
  const segment = book?.[0] ?? ''
  const tab = tabsFor(t).find((x) => x.segment === segment)
  return {
    title: tab && segment ? `${t.name} — ${tab.title}` : t.name,
    alternates: { canonical: talentPath(t) + (segment ? `/${segment}` : '') },
    openGraph: t.cover?.asset ? { images: [urlFor(t.cover).width(1200).height(630).url()] } : undefined,
  }
}

export default async function TalentPage({ params }: PageProps<'/[site]/talent/[slug]/[[...book]]'>) {
  const { site, slug, book } = await params
  const t = await load(site as Site, slug)
  if (!t) notFound()

  // Links sent while her polaroids were on the site lead to her page.
  if (book?.length === 1 && book[0] === 'polaroids') permanentRedirect(talentPath(t))

  const tabs = tabsFor(t)
  const segment = book?.[0] ?? tabs[0]?.segment ?? ''
  if ((book?.length ?? 0) > 1 || (book && !tabs.some((x) => x.segment === segment))) notFound()

  // The boards she stands on (the main one, where the site has it, and her categories), each with
  // the model before her and the one after (round and round): her page offers them, on the board
  // it was opened from, so a booker goes through a board without going back to it.
  const lines = await sanityFetch<BoardLines>(
    BOARD_LINES_QUERY,
    { id: singletonId('siteSettings', site as Site), division: SITES[site as Site].division },
    { noMain: false, main: [], categories: [] },
    ['talent', 'category', 'siteSettings'],
  )
  const onlyCategories = lines.noMain && lines.categories.length > 0
  const around = [...(onlyCategories ? [] : [{ board: '', line: lines.main }]), ...lines.categories.map((c) => ({ board: c.slug, line: c.talents ?? [] }))].flatMap(({ board, line }) => {
    const i = line.findIndex((x) => x.slug === t.slug)
    if (i < 0) return []
    const beside = (d: number) => {
      const m = line[(i + d + line.length) % line.length]
      return line.length > 1 ? { name: m.name, href: talentPath(m) } : undefined
    }
    return [{ board, home: sitePath(site as Site, board ? `/models/${board}` : '/models'), prev: beside(-1), next: beside(1) }]
  })

  const base = talentPath(t)
  return (
    <ModelSheet
      key={t._id}
      around={around}
      talent={{ _id: t._id, name: t.name, slug: t.slug, division: t.division, cover: t.cover }}
      name={t.name}
      division={t.division}
      measurements={t.measurements}
      bio={t.bio}
      instagram={t.instagram}
      books={booksFor(t)}
      initial={segment}
      base={base}
      compCard={`${base}/comp-card`}
      closeHref={around[0]?.home ?? sitePath(site as Site, onlyCategories ? `/models/${lines.categories[0].slug}` : '/models')}
    />
  )
}
