import type { ReactNode } from 'react'

export type LegalSection = { title: string; body: ReactNode }

/** A legal page (privacy, accessibility): the title, the opening, then the numbered sections and the footing. */
export function LegalPage({ title, intro, sections, footer }: { title: string; intro: ReactNode; sections: LegalSection[]; footer: ReactNode }) {
  return (
    <article className="mx-auto max-w-2xl px-gutter pb-24 pt-16 text-[15px] leading-[1.6] md:text-base">
      <h1 className="mb-10 text-[clamp(36px,6vw,56px)] font-bold uppercase leading-[0.95] tracking-tight">{title}</h1>
      <div className="flex flex-col gap-4">{intro}</div>
      <ol className="mt-12 flex flex-col gap-10">
        {sections.map((s, i) => (
          <li key={s.title}>
            <h2 className="mb-3 text-detail font-bold uppercase">
              <span className="mr-3 tabular-nums">{String(i + 1).padStart(2, '0')}.</span>
              {s.title}
            </h2>
            <div className="flex flex-col gap-3 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-1.5 [&_ul]:pl-5">{s.body}</div>
          </li>
        ))}
      </ol>
      <footer className="mt-14 flex flex-col gap-1 border-t border-current/15 pt-6 text-detail">{footer}</footer>
    </article>
  )
}

export const LEGAL_EMAIL = 'info@inch-models.com'
export const mailLink = <a href={`mailto:${LEGAL_EMAIL}`} className="ink-line font-bold">{LEGAL_EMAIL}</a>
export const COMPANY = <>Inch” MODELS LTD, operating under the name Inch” MODELS MGMT (“Inch”, “we”, “our” or “us”)</>
