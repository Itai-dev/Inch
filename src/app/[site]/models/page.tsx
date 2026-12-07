import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { BoardMark } from '@/components/BoardMark'
import { CategoryNav } from '@/components/CategoryNav'
import { TalentBoard } from '@/components/TalentCard'
import { boardHome, loadBoards } from '@/lib/boards'
import { sitePath, SITES, type Site } from '@/lib/sites'
import { sanityFetch } from '@/sanity/lib/client'
import { TALENTS_BY_DIVISION_QUERY } from '@/sanity/lib/queries'
import type { TalentCard } from '@/sanity/lib/types'

export async function generateMetadata({ params }: PageProps<'/[site]/models'>): Promise<Metadata> {
  const site = (await params).site as Site
  return { title: 'Models', description: `The ${SITES[site].brand} board. Open any model's book, add them to your shortlist and send it to us as one booking request.`, alternates: { canonical: sitePath(site, '/models') } }
}

export default async function ModelsPage({ params }: PageProps<'/[site]/models'>) {
  const site = (await params).site as Site
  const { division, label, brand } = SITES[site]
  const [boards, talents] = await Promise.all([loadBoards(site), sanityFetch<TalentCard[]>(TALENTS_BY_DIVISION_QUERY, { division }, [], ['talent'])])
  // A site without a main board (Site settings): Models is its first category.
  if (boards.noMain && boards.categories.length) redirect(boardHome(site, boards))
  const { categories } = boards

  return (
    <div className="pb-10 pt-6 md:pt-10">
      <header className="mb-6 flex flex-col items-center gap-4 px-gutter">
        <h1 className="sr-only">{brand} — {label}</h1>
        <CategoryNav site={site} categories={categories} />
      </header>
      {/* The board keeps the header's side margins. */}
      <div className="px-gutter">
        <BoardMark board="" />
        <TalentBoard talents={talents} />
      </div>
    </div>
  )
}
