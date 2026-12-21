import Link from 'next/link'
import { sitePath, type Site } from '@/lib/sites'
import type { Category } from '@/sanity/lib/types'

/** `noAll`: a site without a main board lists only its categories. */
export function CategoryNav({ site, categories, active, noAll }: { site: Site; categories: Category[]; active?: string; noAll?: boolean }) {
  if (!categories.length) return null
  const cls = (on: boolean) => `${on ? 'border-b border-fg' : 'text-muted hover:text-fg'}`
  return (
    <nav className="label flex flex-wrap justify-center gap-6">
      {!noAll && <Link href={sitePath(site, '/models')} className={cls(!active)}>All</Link>}
      {categories.map((c) => (
        <Link key={c._id} href={sitePath(site, `/models/${c.slug}`)} className={cls(active === c.slug)}>
          {c.title}
        </Link>
      ))}
    </nav>
  )
}
