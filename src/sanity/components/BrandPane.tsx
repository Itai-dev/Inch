'use client'

import { DownloadIcon } from '@sanity/icons/Download'
import { Box, Button, Card, Flex, Heading, Stack, Text } from '@sanity/ui'
import { useWorkspace } from 'sanity'
import { isSite, SITE_KEYS, SITES, type Site } from '@/lib/sites'

/**
 * Brand: the logos as files to download, in the Studio's list under Site settings. Each one is
 * square (2160 × 2160) with room around the mark, so a round profile picture (Instagram's) cuts
 * nothing off. The files are in public/brand, as a PNG and as the same drawing in SVG; INCH” is
 * black on white and DOT. white on black, as on the sites.
 */
const LOGOS: Record<Site, { file: string; title: string; shows: string }[]> = {
  inch: [
    { file: 'inch-symbol', title: 'Symbol', shows: 'The ” alone' },
    { file: 'inch-logo', title: 'Full logo', shows: 'INCH” in full' },
  ],
  dot: [
    { file: 'dot-symbol', title: 'Symbol', shows: 'The ■ alone' },
    { file: 'dot-logo', title: 'Full logo', shows: 'DOT. in full' },
  ],
}

export function BrandPane() {
  const workspace = useWorkspace().name
  // This Studio's own brand first, the sister brand under it.
  const sites = isSite(workspace) ? [workspace, ...SITE_KEYS.filter((s) => s !== workspace)] : SITE_KEYS
  return (
    <Box padding={4} style={{ height: '100%', overflow: 'auto', boxSizing: 'border-box' }}>
      <Stack gap={6}>
        <Stack gap={3}>
          <Heading as="h2" size={2}>
            Logos
          </Heading>
          <Text size={1} muted>
            Ready for Instagram: square, 2160 × 2160, shown here in the circle a profile picture is cut to. PNG is the one to upload; SVG is the same drawing for print or a designer.
          </Text>
        </Stack>
        {sites.map((site) => (
          <Stack key={site} gap={4}>
            <Text size={2} weight="semibold">
              {SITES[site].brand}
            </Text>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 280px))', gap: 16 }}>
              {LOGOS[site].map(({ file, title, shows }) => (
                <Card key={file} border radius={3} padding={4}>
                  <Stack gap={4}>
                    <Flex justify="center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/brand/${file}.svg`}
                        alt={`${SITES[site].brand} ${title.toLowerCase()}`}
                        width={168}
                        height={168}
                        style={{ display: 'block', borderRadius: '50%', boxShadow: '0 0 0 1px rgba(10, 10, 10, 0.15)' }}
                      />
                    </Flex>
                    <Stack gap={2}>
                      <Text size={1} weight="medium">
                        {title}
                      </Text>
                      <Text size={1} muted>
                        {shows}
                      </Text>
                    </Stack>
                    <Flex gap={2} wrap="wrap">
                      <Button as="a" href={`/brand/${file}.png`} download={`${file}.png`} icon={DownloadIcon} text="Download PNG" tone="primary" fontSize={1} padding={3} />
                      <Button as="a" href={`/brand/${file}.svg`} download={`${file}.svg`} text="SVG" mode="ghost" fontSize={1} padding={3} title="The same logo as a vector file" />
                    </Flex>
                  </Stack>
                </Card>
              ))}
            </div>
          </Stack>
        ))}
      </Stack>
    </Box>
  )
}
