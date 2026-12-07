import { revalidateTag } from 'next/cache'
import type { NextRequest } from 'next/server'
import { SITE_CONTENT_TAG } from '@/sanity/lib/client'

/**
 * The Studio calls this the moment something is published (or deleted): everything the site has
 * read from Sanity is dropped, so the next visit to any page reads it afresh instead of waiting
 * for the minute-long cache to run out. Only from the site's own pages (the Studio lives at /studio).
 */
export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin')
  if (!origin || new URL(origin).host !== request.headers.get('host')) return Response.json({ revalidated: false }, { status: 403 })
  // (No stale copy served meanwhile: the next request waits for the fresh one.)
  revalidateTag(SITE_CONTENT_TAG, { expire: 0 })
  return Response.json({ revalidated: true, now: Date.now() })
}
