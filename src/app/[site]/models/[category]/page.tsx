import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BoardMark } from '@/components/BoardMark'
import { CategoryNav } from '@/components/CategoryNav'
import { TalentBoard } from '@/components/TalentCard'
import { loadBoards } from '@/lib/boards'
import { decodeSlug, sitePath, SITES, type Site } from '@/lib/sites'
import { sanityFetch } from '@/sanity/lib/client'
import { CATEGORY_QUERY } from '@/sanity/lib/queries'
import type { Category, TalentCard } from '@/sanity/lib/types'

type CategoryWithTalents = (Category & { talents: TalentCard[] }) | null

const load = (site: Site, category: string) =>
  sanityFetch<CategoryWithTalents>(CATEGORY_QUERY, { division: SITES[site].division, category: decodeSlug(category) }, null, ['category', 'talent'])

export async function generateMetadata({ params }: PageProps<'/[site]/models/[category]'>): Promise<Metadata> {
  const { site, category } = await params
  const data = await load(site as Site, category)
  if (!data) return {}
  return { title: data.title, alternates: { canonical: sitePath(site as Site, `/models/${category}`) } }
}

export default async function CategoryPage({ params }: PageProps<'/[site]/models/[category]'>) {
  const { site: s, category } = await params
  const site = s as Site
  const [data, boards] = await Promise.all([load(site, category), loadBoards(site)])
  if (!data) notFound()

  return (
    <div className="pb-10 pt-6 md:pt-10">
      <header className="mb-6 flex flex-col items-center gap-4 px-gutter">
        <h1 className="sr-only">{data.title}</h1>
        <CategoryNav site={site} categories={boards.categories} active={category} noAll={boards.noMain} />
      </header>
      <div className="px-gutter">
        <BoardMark board={data.slug} />
        <TalentBoard talents={data.talents} />
      </div>
    </div>
  )
}
