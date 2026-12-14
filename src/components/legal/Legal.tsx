/**
 * The legal pages (privacy, accessibility): English first, then the same in Hebrew, right to left.
 * Quiet, readable type in one column; the headings in the site's capitals.
 */

/** A detail only the agency can give (a legal name, a coordinator): marked plainly until it is filled in. */
export function Fill({ children }: { children: React.ReactNode }) {
  return (
    <mark data-placeholder className="rounded-sm bg-alert/15 px-1 font-semibold text-alert">
      [{children}]
    </mark>
  )
}

export function LegalPage({ title, titleHe, updated, children }: { title: string; titleHe: string; updated: React.ReactNode; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-2xl px-gutter py-16 text-[17px] leading-relaxed">
      <h1 className="mb-3 text-5xl font-bold tracking-tight">{title}</h1>
      <p className="mb-10 text-[14px] text-muted">
        Last updated: {updated} ·{' '}
        <a href="#he" lang="he" className="underline">
          {titleHe} בעברית ↓
        </a>
      </p>
      {children}
    </article>
  )
}

/** The Hebrew version, under the English one. */
export function Hebrew({ title, updated, children }: { title: string; updated: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id="he" lang="he" dir="rtl" className="mt-20 border-t border-line pt-12 text-right">
      <h2 className="mb-3 text-4xl font-bold tracking-tight">{title}</h2>
      <p className="mb-10 text-[14px] text-muted">עדכון אחרון: {updated}</p>
      {children}
    </section>
  )
}

export function H({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-3 mt-10 text-[13px] font-bold uppercase tracking-[0.14em]">{children}</h3>
}

export function P({ children }: { children: React.ReactNode }) {
  return <p className="mb-4">{children}</p>
}

export function List({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="mb-4 list-disc space-y-1.5 ps-5">
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  )
}
