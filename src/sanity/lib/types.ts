export type Division = 'women' | 'men'

export type SanityImage = {
  _key?: string
  asset?: { _ref: string }
  /** A crop set in the Studio: the share cut from each side. */
  crop?: { top?: number; bottom?: number; left?: number; right?: number } | null
  alt?: string
  publication?: string
  photographer?: string
  stylist?: string
  hair?: string
  makeup?: string
}

export type Measurements = {
  height?: number
  bust?: number
  waist?: number
  hips?: number
  shoes?: number
  shirt?: string
  pants?: string
  hair?: string
  eyes?: string
}

export type TalentCard = {
  _id: string
  name: string
  slug: string
  division: Division
  cover?: SanityImage
  /** The first few book images, where a query asks for them (the home page's name strip). */
  pics?: SanityImage[] | null
}

export type Talent = TalentCard & {
  portfolio?: SanityImage[]
  polaroids?: SanityImage[]
  measurements?: Measurements
  bio?: string
  instagram?: string
  categories?: { title: string; slug: string }[]
}

export type Category = { _id: string; title: string; slug: string; division: Division }

/** A site's boards: its categories, and whether it has a main board (All). */
export type Boards = { noMain: boolean; categories: Category[] }
type Line = { name: string; slug: string; division: Division }[]
export type BoardLines = { noMain: boolean; main: Line; categories: { slug: string; talents: Line | null }[] }

export type SiteSettings = { email?: string; phone?: string; address?: string; instagram?: string; hours?: string; prints?: SanityImage[] | null }
/** The page an applicant sees once the application is sent (each line falls back to the site's own). */
export type ApplyThanks = { label?: string; title?: string; text?: string }
