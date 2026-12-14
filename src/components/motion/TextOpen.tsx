'use client'

/**
 * INCH” — "Text open" (from Figma Make prototype).
 * Scroll-driven: the ” splits into two strokes; the right stroke writes the
 * statement letter by letter (hard cuts, no fade). The statement is set as large as it can be
 * while staying clear of the header, so the header logo doesn't sink into the big type while
 * it is held.
 */
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { QuoteStroke, STROKE_GAP_RATIO, STROKE_RATIO } from '@/components/brand/Marks'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useScrollProgress } from '@/hooks/useScrollProgress'

// Moved, split and written by 78% of the zone's scroll, then held to be read.
const ANIM_END = 0.78
/** First the ” comes up from under the video, at its own size, to the middle of the screen. Then,
 * with the scroll, it moves to the left, to the statement's start (MOVE_FROM to MOVE_END: a short
 * stretch, so the writing starts soon and the page never seems stuck), then splits (to DROP_END).
 * It stays at the middle of the screen's height the whole way: the statement starts there and
 * runs down from it, the block rising as it is written until it sits centred. */
const MARK_BIG = 1
const MOVE_FROM = 0
const MOVE_END = 0.12
const DROP_END = 0.17
const EXIT_UP = 40
const AIR = 48 // kept clear above and below the written statement (its exit, and room to breathe)
/** Tablets up: the statement's column, as a share of the screen's height (the classes below say the same: 120dvh). */
const COLUMN = 1.2
const WIDTH_PER_FONT = 11 // container width ÷ font size (as large as the height then allows)
/** Phones: larger, the statement filling most of the screen (fewer words a line). */
const WIDTH_PER_FONT_PHONE = 7.6
const AIR_PHONE = 20
const MAX_FONT = 104
const MIN_FONT = 26
const LINE_HEIGHT = 1.28
/** A statement keeps its own line breaks while that leaves it at least this share of the size it would have running on. */
const KEEP_LINES = 0.8
/** Set a little tight, letters and words both. */
const TRACKING = '-0.025em'
// (Phones: the words a touch further apart, where the tight tracking ran them together.)
const WORD_SPACING = 'var(--quote-word, -0.04em)'
/** The marks' distance from the text, in em: about the space between two of its letters. */
const LETTER_GAP = 0.03

/** The bottom of the header logo, with a little air under it. */
const headerBottom = () => (document.querySelector('[data-site-header] > a')?.getBoundingClientRect().bottom ?? 90) + 16

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** The zone's own length (vh) before any `holdVh`: moved, written, then held, over its scroll of 170vh. */
const ZONE_VH = 270

/**
 * Pictures set into the statement (brand artboard 18): gaps held open in the text, a picture in
 * each that the writing opens left to right, like the letters (and closes again scrolling back).
 * Where they go, as shares of the way through the words: after "boutique" and "with a" in the
 * statement as written, and one more toward the end.
 */
const PIC_AT = [0.17, 0.5, 0.82]
/** Each picture's shape: the first two upright, the last across. */
const PIC_UPRIGHT = [true, true, false]
/** How many letters' worth of the writing a picture takes to open: about its width in letters, so it opens at their pace. */
const picSteps = (k: number) => (PIC_UPRIGHT[k] ? 2 : 3)

/** The char indices the pictures sit before: the start of the word after each chosen share of the words. */
function picSlots(text: string, count: number) {
  const starts = [...text.matchAll(/\S+/g)].map((m) => m.index ?? 0)
  const slots = PIC_AT.slice(0, count).map((f) => starts[Math.min(starts.length - 1, Math.max(1, Math.round(f * starts.length)))])
  return [...new Set(slots)].filter((i) => i > 0)
}

/**
 * A closing line in capitals (“… of fashion. WE ARE THE FACE OF THE FUTURE”) always starts a line
 * of its own, at every size, as if it had been typed on a new line in the Studio: the space after
 * the sentence before it becomes a line break.
 */
export const taglineOnItsOwnLine = (text: string) =>
  text.replace(/([.!?…][”"’')\]]*)[ \t]+(?=[A-Z][^a-z\n]*$)/, '$1\n')

/** `holdVh` keeps the written statement pinned for that much more scroll (something can play over it). `pics` opens in the text as it is written. */
export function TextOpen({ text: typed, holdVh = 0, pics = [] }: { text: string; holdVh?: number; pics?: string[] }) {
  const text = useMemo(() => taglineOnItsOwnLine(typed), [typed])
  const reduced = useReducedMotion()
  const { ref: zoneRef, progress: rawProgress } = useScrollProgress<HTMLDivElement>()
  // The timeline runs over the zone's own scroll; any hold comes after it.
  const progress = reduced ? 1 : Math.min(1, (rawProgress * (ZONE_VH - 100 + holdVh)) / (ZONE_VH - 100))

  const slots = useMemo(() => picSlots(text, pics.length), [text, pics.length])
  const wrapRef = useRef<HTMLDivElement>(null)
  const picRefs = useRef<(HTMLSpanElement | null)[]>([])
  const textRef = useRef<HTMLParagraphElement>(null)
  const rightRef = useRef<HTMLDivElement>(null)
  const leftRef = useRef<HTMLDivElement>(null)
  const charRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [font, setFont] = useState(MAX_FONT)
  /** Written with its own line breaks: kept as set from tablets up when they leave the type large (phones just wrap it). */
  const lines = text.includes('\n')
  /** Its lines are too long to keep at a size worth reading: it runs on as a paragraph instead. */
  const [flow, setFlow] = useState(false)
  const set = lines && !flow
  /** The line breaks that end a sentence: those stay breaks however the statement is set; the others become spaces when it runs on. */
  const hard = useMemo(() => new Set([...text.matchAll(/[.!?…][”"’')\]]*[ \t]*\n/g)].map((m) => (m.index ?? 0) + m[0].length - 1)), [text])

  useEffect(() => {
    const el = wrapRef.current
    const t = textRef.current
    if (!el || !t) return
    /** The statement's size at a font size: `asSet` on its own lines (how wide the longest is), else running on in `width`. */
    const measure = (asSet: boolean, f: number, width: number) => {
      const keep = [t.style.position, t.style.width, t.style.whiteSpace, t.style.fontSize]
      Object.assign(t.style, { position: 'absolute', width: asSet ? 'max-content' : `${width}px`, whiteSpace: asSet ? 'pre' : 'normal', fontSize: `${f}px` })
      const size = { w: t.offsetWidth, h: t.offsetHeight }
      ;[t.style.position, t.style.width, t.style.whiteSpace, t.style.fontSize] = keep
      return size
    }
    const fit = () => {
      // Tablets up: a little wider than the open magazine below it (COLUMN of the screen's height, within 94vw); phones: the screen.
      const phone = window.innerWidth < 768
      const width = phone ? window.innerWidth * 0.9 : Math.min(window.innerWidth * 0.94, window.innerHeight * COLUMN)
      const room = Math.max(160, window.innerHeight - 2 * (headerBottom() + (phone ? AIR_PHONE : AIR)))
      // As large as the width allows, then smaller until the statement, centred and at its highest,
      // stays below the header: the height goes roughly with the square of the size (more lines too).
      // On its own lines: as large as its longest line allows.
      const sizeFor = (asSet: boolean) => {
        let f = asSet ? MAX_FONT : Math.min(MAX_FONT, width / (phone ? WIDTH_PER_FONT_PHONE : WIDTH_PER_FONT))
        for (let i = 0; i < 6; i++) {
          const { w, h } = measure(asSet, f, width)
          if (asSet && w > width) {
            f = Math.max(MIN_FONT, (f * width) / w) * 0.995
            continue
          }
          if (h <= room) break
          f = Math.max(MIN_FONT, f * Math.sqrt(room / h) * 0.98)
        }
        return f
      }
      const running = sizeFor(false)
      if (!lines || phone) return setFont(running)
      // Its own lines are kept when they fit and cost little size; long ones (a paragraph typed
      // with line breaks) would shrink it to small print across the screen.
      const own = sizeFor(true)
      const keep = own >= running * KEEP_LINES && measure(true, own, width).w <= width + 1
      setFlow(!keep)
      setFont(keep ? own : running)
    }
    const ro = new ResizeObserver(fit)
    ro.observe(el.parentElement ?? el)
    return () => ro.disconnect()
  }, [lines])

  const markH = Math.round(font * 0.42)
  const markW = Math.round(markH * STROKE_RATIO)
  const strokeGap = Math.round(markH * STROKE_GAP_RATIO)
  // The marks hang from the top of the capitals: 0.18em at line-height 1.1, plus half of the extra leading.
  const topNudge = Math.round(font * (0.18 + (LINE_HEIGHT - 1.1) / 2))
  // As far from the text as one letter is from the next.
  const sideGap = Math.round(font * LETTER_GAP)

  const animP = Math.min(1, progress / ANIM_END)
  const exitT = Math.max(0, (progress - ANIM_END) / (1 - ANIM_END))
  const moveE = easeInOutCubic(clamp01((animP - MOVE_FROM) / (MOVE_END - MOVE_FROM)))
  const splitT = easeOutCubic(clamp01((animP - MOVE_END) / (DROP_END - MOVE_END)))
  const revealP = Math.max(0, (animP - DROP_END) / (1 - DROP_END))
  // The writing runs through the letters and the pictures alike: a picture takes picSteps letters'
  // worth of the scroll and opens left to right at the letters' pace, the stroke travelling across it.
  const units = text.length + slots.reduce((n, _, k) => n + picSteps(k), 0)
  const u = reduced ? units : revealP * units
  let passed = 0
  let inPic = -1
  let picFrac = 0
  let before = 0 // the pictures' steps before this one
  let stepsPassed = 0
  slots.forEach((at, k) => {
    const from = at + before
    const n = picSteps(k)
    if (u >= from + n) {
      passed++
      stepsPassed += n
    } else if (u >= from) [inPic, picFrac] = [k, (u - from) / n]
    before += n
  })
  const opened = (k: number) => (k < passed ? 1 : k === inPic ? picFrac : 0)
  // How many letters are written.
  const cursor = inPic >= 0 ? slots[inPic] : Math.min(text.length, Math.max(0, u - stepsPassed))
  const leadIdx = Math.min(text.length - 1, Math.max(0, Math.floor(cursor)))
  const leftX = -(markW + sideGap)

  // Position the travelling stroke imperatively (no re-render per frame).
  useLayoutEffect(() => {
    const wrap = wrapRef.current
    const right = rightRef.current
    const left = leftRef.current
    if (!wrap || !right || !left) return
    // The block starts with its first line at the middle of the screen (where the ” arrives), and
    // rises as the statement is written, until it sits centred; then it leaves upward.
    const lift = wrap.offsetHeight / 2 - topNudge - markH / 2
    wrap.style.transform = `translateY(${(reduced ? 0 : lift * (1 - clamp01(revealP))) - exitT * EXIT_UP}px)`
    const wr = wrap.getBoundingClientRect()
    const place = (x: number, y: number, visible: boolean, scale = 1) => {
      right.style.transform = `translate(${x}px, ${y}px) scale(${scale})`
      right.style.opacity = visible ? '1' : '0'
    }
    // Arriving: the whole ”, larger, in the middle of the screen, moving left with the scroll to the
    // statement's start and shrinking about its own centre on the way, at the same height throughout.
    if (moveE < 1 && !reduced) {
      const s = lerp(MARK_BIG, 1, moveE)
      const markFull = markW * 2 + strokeGap
      const cx = lerp(wrap.offsetWidth / 2, leftX + markFull / 2, moveE)
      const cy = topNudge + markH / 2
      const x = cx - (s * markFull) / 2
      const y = cy - (s * markH) / 2
      left.style.transform = `translate(${x}px, ${y}px) scale(${s})`
      place(x + (markW + strokeGap) * s, y, true, s)
      return
    }
    left.style.transform = `translate(${leftX}px, ${topNudge}px)`
    const first = charRefs.current[0]
    if (splitT < 1 || cursor <= 0) {
      const firstRight = first ? first.getBoundingClientRect().right - wr.left + sideGap : sideGap
      const start = leftX + markW + strokeGap
      place(lerp(start, firstRight, splitT), topNudge, true)
      return
    }
    // Crossing a picture: the stroke rides its opening edge, on the line of the letter before it.
    if (inPic >= 0) {
      const pic = picRefs.current[inPic]
      const before = charRefs.current[Math.max(0, slots[inPic] - 1)]
      if (pic && before) {
        const pr = pic.getBoundingClientRect()
        place(pr.left - wr.left + picFrac * pr.width + sideGap, before.getBoundingClientRect().top - wr.top + topNudge, true)
        return
      }
    }
    // Fully open: the closing stroke stays put after the last character.
    if (reduced || leadIdx >= text.length - 1) {
      const last = charRefs.current[text.length - 1]
      if (!last) return
      const lr = last.getBoundingClientRect()
      place(lr.right - wr.left + sideGap, lr.top - wr.top + topNudge, true)
      return
    }
    const lead = charRefs.current[leadIdx]
    if (!lead) return
    const lr = lead.getBoundingClientRect()
    const next = charRefs.current[leadIdx + 1]
    const newRow = next ? Math.abs(next.getBoundingClientRect().top - lr.top) > 4 : false
    if (newRow) place(lr.right - wr.left + sideGap, lr.top - wr.top + topNudge, false)
    else place(lr.right - wr.left + sideGap, lr.top - wr.top + topNudge, true)
  })

  return (
    // Without a hold, phones get a shorter zone (210vh), so the statement doesn't take a long thumb to get past,
    // and it starts tucked under the video, so the ” follows behind it instead of half a screen of white
    // (in svh: a height that holds still while the browser's bars slide away, else the ” jumps).
    <div ref={zoneRef} style={{ height: reduced ? 'auto' : holdVh ? `${ZONE_VH + holdVh}vh` : undefined }} className={`relative ${reduced || holdVh ? '' : 'h-[210vh] md:h-[270vh] max-md:-mt-[22svh]'}`}>
      <div className={`${reduced ? 'py-32' : 'sticky top-0 h-dvh'} flex items-center justify-center overflow-hidden px-gutter`}>
        {/* Placed from the layout effect below (its lift, then its exit). */}
        <div ref={wrapRef} className={`relative max-w-[90vw] md:max-w-[min(94vw,120dvh)] ${set ? 'w-max md:max-w-none' : 'w-[90vw] md:w-[min(94vw,120dvh)]'}`}>
          <div ref={leftRef} aria-hidden className="pointer-events-none absolute left-0 top-0 origin-top-left">
            <QuoteStroke side="left" height={markH} />
          </div>
          <div ref={rightRef} aria-hidden className="pointer-events-none absolute left-0 top-0 origin-top-left transition-opacity duration-100">
            <QuoteStroke side="right" height={markH} />
          </div>
          <p ref={textRef} className={`m-0 font-bold max-[599px]:[--quote-word:0.06em] ${set ? 'md:whitespace-pre-line' : lines ? '' : '[text-wrap:balance]'}`} style={{ fontSize: font, lineHeight: LINE_HEIGHT, letterSpacing: TRACKING, wordSpacing: WORD_SPACING }} aria-label={text.replace(/\s+/g, ' ')}>
            {text.split('').map((c, i) => {
              const k = slots.indexOf(i)
              return (
                <Fragment key={i}>
                  {k >= 0 && (
                    // The gap is always there (so the lines never reflow); the picture opens in it.
                    <span
                      aria-hidden
                      ref={(el) => {
                        picRefs.current[k] = el
                      }}
                      // Upright: from the descenders to the top of the capitals; across: the capitals' height.
                      className={`relative mx-[0.06em] mr-[0.28em] inline-block ${PIC_UPRIGHT[k] ? 'h-[0.92em] w-[0.69em] align-[-0.2em]' : 'h-[0.74em] w-[1.25em] align-[-0.02em]'}`}
                    >
                      <span className="absolute inset-0 overflow-hidden bg-line" style={{ clipPath: `inset(0 ${((1 - opened(k)) * 100).toFixed(2)}% 0 0)` }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={pics[k]} alt="" className="size-full object-cover grayscale" loading="lazy" />
                      </span>
                    </span>
                  )}
                  <span aria-hidden ref={(el) => { charRefs.current[i] = el }} style={{ opacity: i < cursor ? 1 : 0, whiteSpace: hard.has(i) ? 'pre-line' : undefined }}>
                    {c}
                  </span>
                </Fragment>
              )
            })}
          </p>
        </div>
      </div>
    </div>
  )
}
