'use client'

import { PublishIcon } from '@sanity/icons/Publish'
import { Box, Button, Card, Checkbox, Dialog, Flex, Stack, Text } from '@sanity/ui'
import { useCallback, useEffect, useState } from 'react'
import { getPublishedId, useClient, useSchema, useWorkspace, validateDocument, type DocumentActionComponent, type NavbarProps, type SanityDocument } from 'sanity'
import { apiVersion } from '../env'
import { isOtherSites } from '../schemaTypes/division'

type Pending = { id: string; label: string; type: string; isNew: boolean; error?: string }

/**
 * Publish all: every change waiting in this site's Studio (Publish alone only publishes the
 * document that is open). Lists them first, each ticked, so a half-made model can be left out; one
 * with an error (no name, a taken address…) can't be ticked.
 */
function usePublishAll() {
  const client = useClient({ apiVersion })
  const workspace = useWorkspace()
  const schema = useSchema()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState<Pending[] | null>(null)
  const [chosen, setChosen] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setPending(null)
    setError(null)
    const { drafts, published } = await client.fetch<{ drafts: (SanityDocument & { name?: string; title?: string })[]; published: string[] }>(
      `{ "drafts": *[_id in path("drafts.**")], "published": *[!(_id in path("drafts.**")) && !(_id in path("versions.**"))]._id }`,
      {},
      { perspective: 'raw' },
    )
    const live = new Set(published)
    const mine = drafts.filter((d) => !isOtherSites(d)).map((d) => ({ ...d, isNew: !live.has(getPublishedId(d._id)) }))
    const list = await Promise.all(
      mine.map(async (d): Promise<Pending> => {
        const markers = await validateDocument({ document: d, workspace, environment: 'studio' })
        const err = markers.find((m) => m.level === 'error')
        return {
          id: d._id,
          label: d.name || d.title || schema.get(d._type)?.title || d._type,
          type: schema.get(d._type)?.title || d._type,
          isNew: d.isNew,
          error: err ? (typeof err.message === 'string' ? err.message : 'Has an error') : undefined,
        }
      }),
    )
    list.sort((a, b) => a.type.localeCompare(b.type) || a.label.localeCompare(b.label))
    setPending(list)
    setChosen(new Set(list.filter((p) => !p.error).map((p) => p.id)))
  }, [client, workspace, schema])

  const publish = async () => {
    setBusy(true)
    setError(null)
    try {
      await client.action(
        [...chosen].map((draftId) => ({ actionType: 'sanity.action.document.publish' as const, draftId, publishedId: getPublishedId(draftId) })),
      )
      setOpen(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const toggle = (id: string) =>
    setChosen((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  const begin = () => {
    setOpen(true)
    load().catch((e) => setError(e instanceof Error ? e.message : String(e)))
  }
  const close = () => !busy && setOpen(false)
  const content = (
    <Stack gap={4}>
      {!pending && !error && <Text size={1}>Looking for unpublished changes…</Text>}
      {pending?.length === 0 && <Text size={1}>Everything is published: nothing is waiting.</Text>}
      {!!pending?.length && (
        <>
          <Text size={1} muted>
            These have changes that aren&apos;t on the site yet. Untick any you aren&apos;t ready to publish.
          </Text>
          <Stack gap={2}>
            {pending.map((p) => (
              <Card key={p.id} as="label" padding={2} radius={2} tone={p.error ? 'critical' : 'default'} style={{ cursor: p.error ? 'default' : 'pointer' }}>
                <Flex align="center" gap={3}>
                  <Checkbox checked={chosen.has(p.id)} disabled={!!p.error || busy} onChange={() => toggle(p.id)} />
                  <Box flex={1}>
                    <Stack gap={2}>
                      <Text size={1} weight="medium">
                        {p.label}
                      </Text>
                      <Text size={0} muted>
                        {p.type}
                        {p.isNew ? ' · new, not on the site yet' : ''}
                        {p.error ? ` · can't publish: ${p.error}` : ''}
                      </Text>
                    </Stack>
                  </Box>
                </Flex>
              </Card>
            ))}
          </Stack>
        </>
      )}
      {error && (
        <Card padding={3} radius={2} tone="critical">
          <Text size={1}>{error}</Text>
        </Card>
      )}
    </Stack>
  )
  const footer = (
    <Flex justify="flex-end" gap={2} padding={3}>
      <Button mode="bleed" text="Cancel" disabled={busy} onClick={() => setOpen(false)} />
      <Button
        tone="positive"
        icon={PublishIcon}
        text={busy ? 'Publishing…' : `Publish ${chosen.size || ''}`.trim()}
        disabled={busy || !chosen.size}
        onClick={publish}
      />
    </Flex>
  )
  return { open, begin, close, content, footer }
}

/** In each document's menu, next to Publish. */
export const PublishAllAction: DocumentActionComponent = () => {
  const all = usePublishAll()
  return {
    label: 'Publish all',
    icon: PublishIcon,
    onHandle: all.begin,
    dialog: all.open && { type: 'dialog', header: 'Publish all changes', width: 'small', onClose: all.close, content: all.content, footer: all.footer },
  }
}
PublishAllAction.displayName = 'PublishAllAction'

/**
 * And in plain sight: a strip under the Studio's top bar, on every screen, saying how many changes
 * of this site are waiting (drafts), with the button beside it.
 */
export function PublishAllNavbar(props: NavbarProps) {
  const all = usePublishAll()
  const client = useClient({ apiVersion })
  const [waiting, setWaiting] = useState<number | null>(null)
  useEffect(() => {
    let live = true
    let timer = 0
    const count = () =>
      client
        .fetch<{ _id: string; division?: string }[]>(`*[_id in path("drafts.**")]{ _id, division }`, {}, { perspective: 'raw' })
        .then((d) => live && setWaiting(d.filter((x) => !isOtherSites(x)).length))
        .catch(() => {})
    count()
    // Counted again a moment after anything is edited or published.
    const sub = client.listen(`*[_id in path("drafts.**")]`, {}, { includeResult: false, visibility: 'query', events: ['mutation'] }).subscribe({
      next: () => {
        clearTimeout(timer)
        timer = window.setTimeout(count, 800)
      },
      error: () => {},
    })
    return () => {
      live = false
      clearTimeout(timer)
      sub.unsubscribe()
    }
  }, [client, all.open])

  // Anything published, unpublished or deleted: the website is told at once to read it afresh (it
  // otherwise keeps what it has for a minute or more), and the strip says so.
  const [site, setSite] = useState<'' | 'updating' | 'live' | 'failed'>('')
  useEffect(() => {
    let timer = 0
    let fade = 0
    const refresh = () =>
      fetch('/api/revalidate', { method: 'POST' })
        .then((r) => setSite(r.ok ? 'live' : 'failed'))
        .catch(() => setSite('failed'))
        .finally(() => {
          clearTimeout(fade)
          fade = window.setTimeout(() => setSite(''), 8000)
        })
    const sub = client
      .listen(`*[!(_id in path("drafts.**")) && !(_id in path("versions.**"))]`, {}, { includeResult: false, visibility: 'query', events: ['mutation'] })
      .subscribe({
        next: () => {
          setSite('updating')
          clearTimeout(timer)
          timer = window.setTimeout(refresh, 1200)
        },
        error: () => {},
      })
    return () => {
      clearTimeout(timer)
      clearTimeout(fade)
      sub.unsubscribe()
    }
  }, [client])
  return (
    <Stack>
      {props.renderDefault(props)}
      <Card borderBottom paddingX={3} paddingY={2}>
        <Flex align="center" justify="flex-end" gap={3}>
          {site && (
            <Text size={1} weight="medium">
              {site === 'updating' ? 'Updating the website…' : site === 'live' ? '✓ Published: the website is up to date' : 'Published (the website will catch up within a minute)'}
            </Text>
          )}
          <Text size={1} muted>
            {waiting === null ? '' : waiting === 0 ? 'Everything is published' : `${waiting} unpublished ${waiting === 1 ? 'change' : 'changes'}`}
          </Text>
          <Button icon={PublishIcon} text="Publish all" tone="positive" mode={waiting ? 'default' : 'ghost'} fontSize={1} padding={2} onClick={all.begin} />
        </Flex>
      </Card>
      {all.open && (
        <Dialog id="publish-all" header="Publish all changes" width={1} onClose={all.close} onClickOutside={all.close} footer={all.footer}>
          <Box padding={4}>{all.content}</Box>
        </Dialog>
      )}
    </Stack>
  )
}
