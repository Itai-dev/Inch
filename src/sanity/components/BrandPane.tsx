'use client'

import { DownloadIcon } from '@sanity/icons/Download'
import { Box, Button, Card, Flex, Stack, Text } from '@sanity/ui'
import { useWorkspace } from 'sanity'
import { isSite, SITE_KEYS, SITES, type Site } from '@/lib/sites'

/**
 * Brand: the logos and the Instagram highlight covers as files to download, in the Studio's list
 * under Site settings. Each one is square (2160 × 2160) with room around the drawing, so a round
 * picture (Instagram's profile picture and highlight circles) cuts nothing off. The files are in
 * public/brand, as a PNG and as the same drawing in SVG; INCH” is black on white and DOT. white on
 * black, as on the sites.
 */
type BrandFile = { file: string; title: string; shows?: string }

const LOGOS: Record<Site, BrandFile[]> = {
  inch: [
    { file: 'inch-symbol', title: 'Symbol', shows: 'The ” alone' },
    { file: 'inch-logo', title: 'Full logo', shows: 'INCH” in full' },
  ],
  dot: [
    { file: 'dot-symbol', title: 'Symbol', shows: 'The ■ alone' },
    { file: 'dot-logo', title: 'Full logo', shows: 'DOT. in full' },
  ],
}

/** One cover per Instagram highlight: the same eight subjects on both sites, each in its site's colours. */
const HIGHLIGHTS: Record<Site, BrandFile[]> = {
  inch: [
    { file: 'highlights/inch-01-polas', title: 'Polas' },
    { file: 'highlights/inch-02-be-a-inch', title: 'Be a Inch' },
    { file: 'highlights/inch-03-about-us', title: 'About us' },
    { file: 'highlights/inch-04-shows', title: 'Shows' },
    { file: 'highlights/inch-05-campaigns', title: 'Campaigns' },
    { file: 'highlights/inch-06-editorials', title: 'Editorials' },
    { file: 'highlights/inch-07-new-faces', title: 'New faces' },
    { file: 'highlights/inch-08-contact', title: 'Contact' },
  ],
  dot: [
    { file: 'highlights/dot-01-polas', title: 'Polas' },
    { file: 'highlights/dot-02-be-a-dot', title: 'Be a DOT.' },
    { file: 'highlights/dot-03-about-us', title: 'About us' },
    { file: 'highlights/dot-04-shows', title: 'Shows' },
    { file: 'highlights/dot-05-campaigns', title: 'Campaigns' },
    { file: 'highlights/dot-06-editorials', title: 'Editorials' },
    { file: 'highlights/dot-07-new-faces', title: 'New faces' },
    { file: 'highlights/dot-08-contact', title: 'Contact' },
  ],
}

/** One file: the picture in the circle it will be cut to, its name, and its two downloads. */
function Tile({ brand, item, size }: { brand: string; item: BrandFile; size: 'large' | 'small' }) {
  const { file, title, shows } = item
  const large = size === 'large'
  const name = file.split('/').pop()
  const side = large ? 168 : 96
  return (
    <Card border radius={3} padding={large ? 4 : 3}>
      <Stack gap={large ? 4 : 3}>
        <Flex justify="center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/brand/${file}.svg`}
            alt={`${brand} ${title}`}
            width={side}
            height={side}
            loading="lazy"
            style={{ display: 'block', borderRadius: '50%', boxShadow: '0 0 0 1px rgba(10, 10, 10, 0.15)' }}
          />
        </Flex>
        <Stack gap={2}>
          <Text size={1} weight="medium" align={large ? 'left' : 'center'}>
            {title}
          </Text>
          {shows && (
            <Text size={1} muted>
              {shows}
            </Text>
          )}
        </Stack>
        <Flex gap={2} wrap="wrap" justify={large ? 'flex-start' : 'center'}>
          <Button
            as="a"
            href={`/brand/${file}.png`}
            download={`${name}.png`}
            icon={DownloadIcon}
            text={large ? 'Download PNG' : 'PNG'}
            tone="primary"
            fontSize={1}
            padding={large ? 3 : 2}
            title={`Download ${title} as a PNG`}
          />
          <Button
            as="a"
            href={`/brand/${file}.svg`}
            download={`${name}.svg`}
            text="SVG"
            mode="ghost"
            fontSize={1}
            padding={large ? 3 : 2}
            title="The same drawing as a vector file"
          />
        </Flex>
      </Stack>
    </Card>
  )
}

function Group({ title, note, min, max, children }: { title: string; note?: string; min: number; max: number; children: React.ReactNode }) {
  return (
    <Stack gap={3}>
      <Text size={1} weight="semibold">
        {title}
      </Text>
      {note && (
        <Text size={1} muted>
          {note}
        </Text>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${min}px, ${max}px))`, gap: 16 }}>{children}</div>
    </Stack>
  )
}

export function BrandPane() {
  const workspace = useWorkspace().name
  // This Studio's own brand first, the sister brand under it.
  const sites = isSite(workspace) ? [workspace, ...SITE_KEYS.filter((s) => s !== workspace)] : SITE_KEYS
  return (
    <Box padding={4}>
      <Stack gap={6}>
        <Text size={1} muted>
          Ready for Instagram: every file is square, 2160 × 2160, and shown here in the circle Instagram cuts it to. PNG is the one to upload; SVG is the same drawing for print or a designer.
        </Text>
        {sites.map((site) => (
          <Stack key={site} gap={5}>
            <Text size={3} weight="semibold">
              {SITES[site].brand}
            </Text>
            <Group title="Logos" min={220} max={280}>
              {LOGOS[site].map((item) => (
                <Tile key={item.file} brand={SITES[site].brand} item={item} size="large" />
              ))}
            </Group>
            <Group title="Highlight covers" note="One for each Instagram highlight, to set as its cover." min={140} max={170}>
              {HIGHLIGHTS[site].map((item) => (
                <Tile key={item.file} brand={SITES[site].brand} item={item} size="small" />
              ))}
            </Group>
          </Stack>
        ))}
      </Stack>
    </Box>
  )
}
