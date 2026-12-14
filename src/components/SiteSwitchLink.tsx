'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

/** sessionStorage key: the INCH” hero skips its loader and starts at the video reveal. (No longer set by the switch: each site opens with its own full intro the first time.) */
export const SKIP_HERO_LOADER = 'inch:skip-hero-loader'

/**
 * Link to the other site. The first time you arrive at a site this session (through here or any
 * other way) its home page plays its whole intro, the blinking ” or ■ included; after that it opens
 * straight on the video. (`toInch` is kept for the callers.)
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function SiteSwitchLink({ href, toInch, className, label, children }: { href: string; toInch: boolean; className?: string; label: string; children: ReactNode }) {
  return (
    <Link href={href} aria-label={label} className={className}>
      {children}
    </Link>
  )
}
