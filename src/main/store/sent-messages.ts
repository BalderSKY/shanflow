// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { readdir, readFile } from 'fs/promises'
import { join } from 'path'
import type { MessageRecord } from './chat-store'

export type SentMessage = Omit<MessageRecord, 'auto'>
export type PairFilter = (a: string, b: string) => boolean

const READS_AT_ONCE = 16
const REPORT_TITLE = 'Reported back · '

function isAutomatic({ auto, title, text, fromTitle }: MessageRecord): boolean {
  if (auto || title?.startsWith(REPORT_TITLE)) return true
  return text.startsWith(`${fromTitle} declined your message — “`) && text.endsWith('”')
}

async function eachOf<T>(items: readonly T[], work: (item: T) => Promise<void>): Promise<void> {
  const left = items.values()
  const worker = async (): Promise<void> => {
    for (const item of left) await work(item)
  }
  await Promise.all(Array.from({ length: READS_AT_ONCE }, worker))
}

const namesIn = (folder: string): Promise<string[]> => readdir(folder).catch(() => [])

async function readRecord(path: string): Promise<MessageRecord | null> {
  try {
    return JSON.parse(await readFile(path, 'utf8')) as MessageRecord
  } catch {
    return null
  }
}

export async function eachSentSince(root: string, since: number, between: PairFilter, visit: (message: SentMessage) => void): Promise<void> {
  const pairs = (await namesIn(root)).filter((name) => {
    const [a, b, more] = name.split('__')
    return !!a && !!b && more === undefined && between(a, b)
  })
  const files: string[] = []
  await eachOf(pairs, async (pair) => {
    const recent = (await namesIn(join(root, pair))).filter((file) => file.endsWith('.json') && parseInt(file, 10) >= since)
    files.push(...recent.map((file) => join(root, pair, file)))
  })
  await eachOf(files, async (file) => {
    const record = await readRecord(file)
    if (record && !isAutomatic(record)) visit(record)
  })
}
