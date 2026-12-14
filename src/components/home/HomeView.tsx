import { QuoteVideoHero, type HeroMedia } from '@/components/motion/QuoteVideoHero'
import { TextOpen } from '@/components/motion/TextOpen'
import { StoryMagazine, StoryShowcase, type Chapter, type MagazineDoc } from './HomeSections'
import { DEFAULT_DOT_STATEMENT, DEFAULT_STATEMENT } from '@/lib/copy'
import { singletonId, SITES, type Site } from '@/lib/sites'
import { sanityFetch } from '@/sanity/lib/client'
import { urlFor } from '@/sanity/lib/image'
import { HOME_QUERY } from '@/sanity/lib/queries'
import type { SanityImage } from '@/sanity/lib/types'

/**
 * Which telling of the Studio's Home page › Magazine shows under the statement: the row that
 * travels sideways as you scroll ('row'), or the magazine you leaf through ('magazine', kept to
 * bring back). Both read the same content.
 */
const HOME_STORY = 'row' as 'row' | 'magazine'

type Home = {
  heroVideos?: ({ _type: 'heroVideo'; src?: string; poster?: SanityImage } | ({ _type: 'heroImage' } & SanityImage))[] | null
  heroVideo?: string
  heroPoster?: SanityImage
  statement?: string
  intro?: string
  introImages?: SanityImage[]
  story?: Chapter[] | null
  magazine?: MagazineDoc
  row?: { title?: string | null; text?: string | null } | null
} | null

/**
 * The home page for a site. `hero` picks how INCH”'s ” opens into the video: it grows with the
 * video inside it (the live home, first tried on /logotest) or it splits (the earlier opening).
 */
export async function HomeView({ site, hero = 'grow' }: { site: Site; hero?: 'split' | 'grow' }) {
  const { division } = SITES[site]
  const home = await sanityFetch<Home>(HOME_QUERY, { id: singletonId('homePage', site) }, null, ['homePage'])
  const isDot = site === 'dot'

  const posterUrl = (img?: SanityImage) => (img?.asset ? urlFor(img).width(2000).url() : undefined)
  const heroMedia = (h: Home) => {
    const list = (h?.heroVideos ?? []).flatMap<HeroMedia>((m) =>
      m?._type === 'heroImage'
        ? m.asset ? [{ kind: 'image', src: urlFor(m).width(2400).url() }] : []
        : m?.src ? [{ kind: 'video', src: m.src, poster: posterUrl(m.poster) }] : [],
    )
    if (!list.length && h?.heroVideo) list.push({ kind: 'video', src: h.heroVideo, poster: posterUrl(h.heroPoster) })
    return list
  }
  // Each site shows only its own Home page's videos: DOT. never borrows INCH”'s (nor the other way round).
  const videos = heroMedia(home)

  // Both sites alike: the mark (INCH”'s ”, DOT.'s ■) opens to the full-screen video → the statement
  // on scroll → the shows and campaigns (the sideways row, or the magazine).
  return (
    <>
      <QuoteVideoHero videos={videos} opening={hero} division={division} />
      <TextOpen text={home?.statement || (isDot ? DEFAULT_DOT_STATEMENT : DEFAULT_STATEMENT)} />
      {HOME_STORY === 'magazine' ? (
        <StoryMagazine site={site} chapters={home?.story} magazine={home?.magazine} />
      ) : (
        <StoryShowcase site={site} chapters={home?.story} magazine={home?.magazine} row={home?.row} />
      )}
    </>
  )
}
