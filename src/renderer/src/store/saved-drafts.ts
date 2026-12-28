// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { DraftSave, SavedDraft } from '@shared/protocol'
import type { ComposerDoc, State } from './types'
import { joinDocs } from './composer-doc'

const api = window.api

const PAUSE_MS = 500
const LONGEST_WAIT_MS = 1_500
const PART_MIN_CHARS = 20_000

interface OnDisk {
  body: string
  ids: Map<string, string>
}

interface Waiting {
  key: string
  read: () => ComposerDoc
  since: number
  timer: ReturnType<typeof setTimeout>
}

const onDisk = new Map<string, OnDisk>()
let waiting: Waiting | undefined

const isEmpty = (d: ComposerDoc): boolean => !d.images.length && !d.files.length && d.segs.every((s) => s.k === 'text' && !s.text.trim())

export function draftChanged(key: string, read: () => ComposerDoc): void {
  const since = waiting?.since ?? Date.now()
  clearTimeout(waiting?.timer)
  waiting = { key, read, since, timer: setTimeout(flushDraft, Math.min(PAUSE_MS, since + LONGEST_WAIT_MS - Date.now())) }
  if (isEmpty(read())) flushDraft()
}

export function flushDraft(): void {
  if (!waiting) return
  const { key, read, timer } = waiting
  clearTimeout(timer)
  waiting = undefined
  saveDraft(key, read())
}

export function saveDraft(key: string, doc: ComposerDoc): void {
  const before = onDisk.get(key)
  if (isEmpty(doc)) {
    if (before) send(key, null)
    onDisk.delete(key)
    return
  }
  const { body, ids, parts } = pack(doc, before?.ids)
  if (body === before?.body) return
  onDisk.set(key, { body, ids })
  const inline = doc.blocks.flatMap((b) => b.media?.file ?? [])
  send(key, { body, parts, keep: [...ids.values()], files: [...doc.files, ...inline] })
}

function send(key: string, draft: DraftSave | null): void {
  api.saveDraft(key, draft).catch(() => onDisk.set(key, { body: '', ids: new Map() }))
}

function pack(doc: ComposerDoc, saved?: ReadonlyMap<string, string>): OnDisk & SavedDraft {
  const ids = new Map<string, string>()
  const parts: Record<string, string> = {}
  const used = new Set(doc.segs.map((s) => (s.k === 'ref' ? s.id : '')))
  const body = JSON.stringify({ ...doc, blocks: doc.blocks.filter((b) => used.has(b.id)) }, (_key, value: unknown) => {
    if (typeof value !== 'string' || value.length < PART_MIN_CHARS) return value
    const id = ids.get(value) ?? saved?.get(value) ?? crypto.randomUUID()
    if (!saved?.has(value)) parts[id] = value
    ids.set(value, id)
    return { part: id }
  })
  return { body, ids, parts }
}

function unpack({ body, parts }: SavedDraft): { doc: ComposerDoc; ids: Map<string, string> } {
  const ids = new Map<string, string>()
  const doc = JSON.parse(body, (_key, value: unknown) => {
    if (typeof value !== 'object' || value === null || !('part' in value)) return value
    const id = String(value.part)
    const text = parts[id]
    if (text) ids.set(text, id)
    return text
  }) as ComposerDoc
  return { doc: withoutLost(doc), ids }
}

const withoutLost = (doc: ComposerDoc): ComposerDoc => ({
  segs: doc.segs.filter((s) => s.k !== 'text' || s.text),
  blocks: doc.blocks.filter((b) => (b.media ? b.media.data : b.text)),
  images: doc.images.filter((im) => im.data),
  files: doc.files
})

type StoredDrafts = Pick<State, 'drafts' | 'docDrafts' | 'imageDrafts' | 'fileDrafts' | 'blockDrafts' | 'parkedRestores'>

export function draftsOf(s: State): StoredDrafts {
  const { drafts, docDrafts, imageDrafts, fileDrafts, blockDrafts, parkedRestores } = s
  return { drafts, docDrafts, imageDrafts, fileDrafts, blockDrafts, parkedRestores }
}

export function saveStoredDraft(s: State, key: string): void {
  const typed: ComposerDoc = {
    segs: s.docDrafts[key]?.segs ?? [],
    blocks: s.blockDrafts[key] ?? [],
    images: s.imageDrafts[key] ?? [],
    files: s.fileDrafts[key] ?? []
  }
  const parked = s.parkedRestores[key]
  saveDraft(key, joinDocs([...(parked ? [parked] : []), typed].filter((d) => !isEmpty(d))))
}

export async function openDrafts(store: { setState(patch: StoredDrafts): void }): Promise<void> {
  window.addEventListener('pagehide', flushDraft)
  onDisk.clear()
  const found: StoredDrafts = { drafts: {}, docDrafts: {}, imageDrafts: {}, fileDrafts: {}, blockDrafts: {}, parkedRestores: {} }
  for (const [key, saved] of Object.entries(await api.loadDrafts().catch((): Record<string, SavedDraft> => ({})))) {
    try {
      const { doc, ids } = unpack(saved)
      const text = doc.segs.map((s) => (s.k === 'text' ? s.text : '')).join('')
      onDisk.set(key, { body: saved.body, ids })
      found.drafts[key] = text
      found.docDrafts[key] = { text, segs: doc.segs }
      found.imageDrafts[key] = doc.images
      found.fileDrafts[key] = doc.files
      found.blockDrafts[key] = doc.blocks
    } catch {
      continue
    }
  }
  store.setState(found)
}
