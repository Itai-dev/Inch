import { createClient, type QueryParams } from 'next-sanity'
import { apiVersion, dataset, isSanityConfigured, projectId } from '../env'

/** On everything the site reads from Sanity: dropped at once when the Studio publishes (api/revalidate). */
export const SITE_CONTENT_TAG = 'sanity'

// Straight from the API, not Sanity's CDN (which can hand back the old copy for a while after a
// publish): the site keeps its own copy of each answer anyway.
export const client = isSanityConfigured
  ? createClient({ projectId, dataset, apiVersion, useCdn: false })
  : null

/** Server-only client with write access (selections, applications). */
export function getWriteClient() {
  const token = process.env.SANITY_API_WRITE_TOKEN
  if (!isSanityConfigured || !token) return null
  return createClient({ projectId, dataset, apiVersion, token, useCdn: false })
}

/**
 * Fetch helper. Returns `fallback` while Sanity isn't configured yet,
 * so the site builds and runs before the CMS project exists.
 */
export async function sanityFetch<T>(
  query: string,
  params: QueryParams = {},
  fallback: T,
  tags: string[] = [],
): Promise<T> {
  if (!client) return fallback
  return client.fetch<T>(query, params, { next: { revalidate: 60, tags: [SITE_CONTENT_TAG, ...tags] } })
}
