import { PDFArray, PDFDocument, PDFName, PDFString, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from 'pdf-lib'
import { LEFT_PATH, RIGHT_PATH } from '@/components/brand/Marks'
import { DEMO_CONTACT } from '@/lib/copy'
import { SITES, talentPath, type Site } from '@/lib/sites'
import { caps, cmToFeet, cmToInches } from '@/lib/units'
import { urlFor } from '@/sanity/lib/image'
import type { SanityImage, SiteSettings, Talent } from '@/sanity/lib/types'

/**
 * Comp cards as a PDF: A4 landscape, a page a model. Cover on the left, four book images on the
 * right; the name, measurements (cm and inches) and the agency's contact along the bottom. The
 * name and a "View online" line link to the model's page on the site, so the card is a way in.
 * The polaroids are a PDF of their own, made in the Studio only (they aren't on the site): three a
 * page, as large as the page's width allows, each print in its white frame, over her name.
 */
const W = 842
const H = 595
const M = 28
const FOOT = 92
const INK = rgb(0.04, 0.04, 0.04)
const MUTED = rgb(0.43, 0.43, 0.43)
/** The model's name, in points. */
const NAME_PT = 24

/** What goes in: the comp cards, or (from the Studio) the polaroids. */
export type CardsMode = 'cards' | 'polaroids'

/** The models' polaroids that can be drawn. */
export const polaroidsOf = (t: Talent) => (t.polaroids ?? []).filter((i) => i.asset)

/** One PDF with a comp card (or the polaroids) of each model, in order. `origin` makes the links absolute. */
export async function compCardsPdf(talents: Talent[], site: Site, settings: SiteSettings | null, origin: string, mode: CardsMode = 'cards') {
  const pdf = await PDFDocument.create()
  const what = mode === 'polaroids' ? 'polaroids' : talents.length === 1 ? 'comp card' : 'comp cards'
  pdf.setTitle(talents.length === 1 ? `${talents[0].name} — ${what}` : `${SITES[site].brand} — ${what}`)
  const fonts = { bold: await pdf.embedFont(StandardFonts.HelveticaBold), regular: await pdf.embedFont(StandardFonts.Helvetica) }
  for (const t of talents) {
    if (mode === 'polaroids') await drawPolaroids(pdf, fonts, t, site, origin)
    else await drawCard(pdf, fonts, t, site, settings, origin)
  }
  return pdf.save()
}

const POLS_PER_PAGE = 3
/** A polaroid: a 3:4 picture in a white frame 5% of its width at the sides and top, 18% at the foot. */
const POL_SIDE = 0.05
const POL_FOOT = 0.18
const POL_ASPECT = 1 / (POL_SIDE + (1 - 2 * POL_SIDE) * (4 / 3) + POL_FOOT)

async function drawPolaroids(pdf: PDFDocument, { bold }: { bold: PDFFont; regular: PDFFont }, t: Talent, site: Site, origin: string) {
  // Her polaroids only: no pages without any.
  const all: SanityImage[] = polaroidsOf(t)
  const url = `${origin}${talentPath(t)}`
  const pages = Math.ceil(all.length / POLS_PER_PAGE)
  for (let pg = 0; pg < pages; pg++) {
    const page = pdf.addPage([W, H])
    const items = all.slice(pg * POLS_PER_PAGE, (pg + 1) * POLS_PER_PAGE)
    // Three across, filling the page's width (and no taller than the room above the foot, less
    // their shadows), in the middle of that room; a short last page centred.
    const areaH = H - M - FOOT
    const gap = 18
    const fw = Math.min((W - 2 * M - gap * (POLS_PER_PAGE - 1)) / POLS_PER_PAGE, (areaH - 6) * POL_ASPECT)
    const fh = fw / POL_ASPECT
    const pic = { w: fw * (1 - 2 * POL_SIDE), h: fw * (1 - 2 * POL_SIDE) * (4 / 3) }
    const imgs = await Promise.all(items.map((it) => embed(pdf, it, pic.w, pic.h)))
    const x0 = (W - (items.length * fw + (items.length - 1) * gap)) / 2
    const y = FOOT + (areaH - fh) / 2 + 3
    items.forEach((it, c) => {
      const x = x0 + c * (fw + gap)
      // The print: a soft shadow under it, its white frame, the picture.
      page.drawRectangle({ x: x + 1, y: y - 2.5, width: fw, height: fh, color: rgb(0.87, 0.87, 0.86) })
      page.drawRectangle({ x, y, width: fw, height: fh, color: rgb(0.984, 0.984, 0.973), borderColor: rgb(0.84, 0.84, 0.82), borderWidth: 0.35 })
      const px = x + fw * POL_SIDE
      const py = y + fw * POL_FOOT
      const img = imgs[c]
      if (img) page.drawImage(img, { x: px, y: py, width: pic.w, height: pic.h })
    })
    // Foot: her name and "Polaroids", the agency's mark, and the way to her page.
    const base = FOOT - 36
    const name = safe(t.name.toUpperCase(), bold)
    page.drawText(name, { x: M, y: base, size: NAME_PT, font: bold, color: INK })
    link(pdf, page, [M, base - 4, M + bold.widthOfTextAtSize(name, NAME_PT), base + 20], url)
    page.drawText(pages > 1 ? `POLAROIDS  ${pg + 1} / ${pages}` : 'POLAROIDS', { x: M, y: FOOT - 64, size: 9, font: bold, color: INK })
    drawMark(page, site)
    const view = safe(`VIEW ONLINE  ${url.replace(/^https?:\/\//, '')}`, bold)
    const vw = bold.widthOfTextAtSize(view, 8)
    page.drawText(view, { x: W - M - vw, y: FOOT - 58, size: 8, font: bold, color: INK })
    link(pdf, page, [W - M - vw, FOOT - 61, W - M, FOOT - 50], url)
  }
}

/** The agency's mark (” or ■) at the foot's right, top-aligned with the name's cap height. */
function drawMark(page: PDFPage, site: Site, right = W - M) {
  const markH = 18
  const markTop = FOOT - 36 + 17
  if (SITES[site].division === 'men') {
    page.drawRectangle({ x: right - markH * 0.7, y: markTop - markH * 0.7, width: markH * 0.7, height: markH * 0.7, color: INK })
  } else {
    const k = markH / 72 // brand ” is 64×72
    for (const d of [LEFT_PATH, RIGHT_PATH]) page.drawSvgPath(d, { x: right - 64 * k, y: markTop, scale: k, color: INK })
  }
}

async function drawCard(pdf: PDFDocument, { bold, regular }: { bold: PDFFont; regular: PDFFont }, t: Talent, site: Site, settings: SiteSettings | null, origin: string) {
  const page = pdf.addPage([W, H])

  // Images: the cover left, four more in a 2×2 grid right, every cell 3:4 like the pictures
  // themselves, the whole block in the middle between the margins. Each picture whole: fitted into
  // its cell, never cropped (one shaped otherwise leaves a little white either side).
  const areaH = H - M - FOOT
  const gap = 8
  const cellH = (areaH - gap) / 2
  const cellW = (cellH * 3) / 4
  const coverW = (areaH * 3) / 4
  const blockW = coverW + gap + cellW * 2 + gap
  const coverX = (W - blockW) / 2
  const gridX = coverX + coverW + gap
  const book = (t.portfolio ?? []).filter((i) => i.asset)
  const coverSrc = t.cover?.asset ? t.cover : book[0]
  const rest = book.filter((i) => i.asset?._ref !== coverSrc?.asset?._ref).slice(0, 4)

  const [coverImg, ...gridImgs] = await Promise.all(
    [coverSrc, ...rest].map((img, k) => (img ? embed(pdf, img, k === 0 ? coverW : cellW, k === 0 ? areaH : cellH, false) : null)),
  )
  // A picture as large as fits in its cell, in the middle of it.
  const fitIn = (img: PDFImage, x: number, y: number, w: number, h: number) => {
    const k = Math.min(w / img.width, h / img.height)
    page.drawImage(img, { x: x + (w - img.width * k) / 2, y: y + (h - img.height * k) / 2, width: img.width * k, height: img.height * k })
  }
  if (coverImg) fitIn(coverImg, coverX, FOOT, coverW, areaH)
  gridImgs.forEach((img, k) => {
    if (!img) return
    const col = k % 2
    const row = Math.floor(k / 2)
    fitIn(img, gridX + col * (cellW + gap), FOOT + (1 - row) * (cellH + gap), cellW, cellH)
  })

  // Footer: name, measurements, agency, lined up with the pictures' edges (L and R).
  const L = coverX
  const R = coverX + blockW
  const text = (s: string, x: number, y: number, size: number, font: PDFFont, color = INK) =>
    page.drawText(safe(s, font), { x, y, size, font, color })

  const url = origin + talentPath(t)
  const name = safe(t.name.toUpperCase(), bold)
  const nameW = bold.widthOfTextAtSize(name, NAME_PT)
  const base = FOOT - 36
  // The name on its own; the agency's mark stands at the right.
  text(name, L, base, NAME_PT, bold)
  const end = L + nameW
  link(pdf, page, [L, base - 4, end, base + 20], url)

  // As on the site: the label regular and muted, the value bold.
  const m = t.measurements ?? {}
  const rows: [string, string | undefined][] = [
    ['HEIGHT', m.height ? `${m.height} cm / ${ascii(cmToFeet(m.height))}` : undefined],
    [t.division === 'men' ? 'CHEST' : 'BUST', m.bust ? `${m.bust} cm / ${ascii(cmToInches(m.bust))}` : undefined],
    ['WAIST', m.waist ? `${m.waist} cm / ${ascii(cmToInches(m.waist))}` : undefined],
    ['HIPS', m.hips ? `${m.hips} cm / ${ascii(cmToInches(m.hips))}` : undefined],
    ['T-SHIRT', caps(m.shirt)],
    ['PANTS', caps(m.pants)],
    ['SHOES', m.shoes ? `${m.shoes} EU` : undefined],
    ['HAIR', caps(m.hair)],
    ['EYES', caps(m.eyes)],
  ]
  const right = (s: string, y: number, size: number, font: PDFFont, color = INK) => {
    const v = safe(s, font)
    const w = font.widthOfTextAtSize(v, size)
    page.drawText(v, { x: R - w, y, size, font, color })
    return w
  }
  // Agency mark (” or ■), not the full wordmark.
  drawMark(page, site, R)
  // The way back to her page, then the agency's contact.
  const viewW = right(`VIEW ONLINE  ${url.replace(/^https?:\/\//, '')}`, FOOT - 58, 8, bold)
  link(pdf, page, [R - viewW, FOOT - 61, R, FOOT - 50], url)
  // As on the site: the Studio's details, else the demo ones until they're set.
  const contact = [settings?.email || DEMO_CONTACT.email, settings?.phone || DEMO_CONTACT.phone, (settings?.instagram || DEMO_CONTACT.instagram).replace(/^https?:\/\/(www\.)?instagram\.com\//, '@').replace(/\/$/, '')]
  const contactW = right(contact.filter(Boolean).join('   '), FOOT - 72, 8, regular, MUTED)

  // The sizes in one line, up to the agency's lines on the right: with all of them filled in, closer together.
  const filled = rows.filter((r): r is [string, string] => !!r[1])
  const widths = filled.map(([k, v]) => Math.max(bold.widthOfTextAtSize(safe(v, bold), 9), regular.widthOfTextAtSize(k, 7)))
  const room = R - L - Math.max(viewW, contactW) - 24
  const statGap = filled.length > 1 ? Math.max(6, Math.min(18, (room - widths.reduce((a, b) => a + b, 0)) / (filled.length - 1))) : 0
  let x = L
  filled.forEach(([k, v], i) => {
    text(k, x, FOOT - 58, 7, regular, MUTED)
    text(v, x, FOOT - 70, 9, bold)
    x += widths[i] + statGap
  })
}

/** A clickable area on the page, opening `url`. */
function link(pdf: PDFDocument, page: PDFPage, rect: [number, number, number, number], url: string) {
  const annot = pdf.context.register(
    pdf.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: rect,
      Border: [0, 0, 0],
      A: { Type: 'Action', S: 'URI', URI: PDFString.of(url) },
    }),
  )
  const annots = page.node.lookup(PDFName.of('Annots'))
  if (annots instanceof PDFArray) annots.push(annot)
  else page.node.set(PDFName.of('Annots'), pdf.context.obj([annot]))
}

/** Fetch a Sanity image as JPEG: cropped (hotspot-aware) to the box, or (`crop` off) whole, as large as fits in it. */
async function embed(pdf: PDFDocument, img: SanityImage, w: number, h: number, crop = true): Promise<PDFImage | null> {
  let b = urlFor(img).format('jpg').quality(85)
  if (crop) b = b.width(Math.round(w * 2.5)).height(Math.round(h * 2.5)).fit('crop')
  else {
    // Whole: a width alone, since with a width and a height both the builder cuts the picture to
    // that shape whatever the fit. The width is the one at which it fits the box, from its own
    // size (in the asset's id) less any crop set in the Studio.
    const [, pw, ph] = img.asset?._ref.match(/-(\d+)x(\d+)-/) ?? []
    const c = img.crop ?? {}
    const sw = Number(pw) * (1 - (c.left ?? 0) - (c.right ?? 0))
    const sh = Number(ph) * (1 - (c.top ?? 0) - (c.bottom ?? 0))
    const fitW = sw > 0 && sh > 0 ? Math.min(w, (h * sw) / sh) : w
    b = b.width(Math.round(fitW * 2.5)).fit('max')
  }
  const url = b.url()
  const res = await fetch(url, { headers: { accept: 'image/jpeg' } }).catch(() => null)
  if (!res?.ok) return null
  const buf = new Uint8Array(await res.arrayBuffer())
  if (buf[0] === 0xff && buf[1] === 0xd8) return pdf.embedJpg(buf)
  if (buf[0] === 0x89 && buf[1] === 0x50) return pdf.embedPng(buf)
  return null
}

/** Standard PDF fonts only cover Latin-1: drop accents, skip anything else. */
function safe(s: string, font: PDFFont) {
  return [...s.normalize('NFD').replace(/[̀-ͯ]/g, '')]
    .filter((ch) => {
      try {
        font.encodeText(ch)
        return true
      } catch {
        return false
      }
    })
    .join('')
}

const ascii = (s: string) => s.replace('′', "'").replace('″', '"')
