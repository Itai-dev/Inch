'use client'

import { DownloadIcon } from '@sanity/icons/Download'
import { useState } from 'react'
import { useWorkspace, type DocumentActionComponent } from 'sanity'
import { isSite } from '@/lib/sites'
import type { SanityImage, Talent } from '../lib/types'

/**
 * A model's polaroids as a PDF, laid out like her comp card: in her document's menu, next to
 * Publish. The polaroids aren't on the website; this is how the agency sends them. Made here in the
 * browser from the document as it stands (unpublished changes included), so the site has no
 * address that serves them.
 */
export const DownloadPolaroidsAction: DocumentActionComponent = ({ draft, published }) => {
  const site = useWorkspace().name
  const [state, setState] = useState<'idle' | 'making' | 'error'>('idle')
  const doc = (draft ?? published) as { _id: string; name?: string; slug?: { current?: string }; division?: Talent['division']; polaroids?: SanityImage[] } | null
  const count = (doc?.polaroids ?? []).filter((i) => i.asset).length

  const download = async () => {
    if (!doc || !isSite(site)) return
    setState('making')
    try {
      const { compCardsPdf } = await import('@/lib/comp-card')
      const slug = doc.slug?.current ?? ''
      const talent = { ...doc, name: doc.name ?? '', slug, division: doc.division } as Talent
      const bytes = await compCardsPdf([talent], site, null, location.origin, 'polaroids')
      const href = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }))
      const a = document.createElement('a')
      a.href = href
      a.download = `${(slug || 'model').replace(/[^\w-]+/g, '-')}-polaroids.pdf`
      a.click()
      setTimeout(() => URL.revokeObjectURL(href), 10_000)
      setState('idle')
    } catch {
      setState('error')
    }
  }

  return {
    label: state === 'making' ? 'Making the PDF…' : state === 'error' ? 'Couldn’t make the PDF: try again' : 'Download polaroids',
    icon: DownloadIcon,
    tone: state === 'error' ? 'critical' : 'default',
    disabled: !count || state === 'making',
    title: count ? `${count} ${count === 1 ? 'polaroid' : 'polaroids'}, as a PDF to send` : 'No polaroids yet: add them under Books → Polaroids',
    onHandle: download,
  }
}
DownloadPolaroidsAction.displayName = 'DownloadPolaroidsAction'
