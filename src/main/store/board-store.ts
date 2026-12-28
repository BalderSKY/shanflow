// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs'
import { join } from 'path'
import type { Board, BoardActor, BoardAnswerImage, BoardHistoryLine, BoardImage, BoardItem, PromptImage } from '@shared/protocol'
import { freshBoard } from '@shared/board/board-defaults'
import { boardStatusAction } from '@shared/board/board-items'
import { numberBoardOutputs } from '@shared/board/board-outputs'
import { imageMime } from '@shared/file-lang'
import type { BoardStore } from '../ports/board-store'
import { appendLines } from '../platform/append-lines'
import { keepCorruptFileAside, loadJsonFileSync } from '../platform/atomic-write'
import { BackgroundFile } from './background-file'
import { ProjectFolders, type ProjectPathOf } from './project-folders'

type StoredBoard = Omit<Board, 'topics'> & Partial<Pick<Board, 'topics'>>

function isBoard(value: unknown): value is StoredBoard {
  if (typeof value !== 'object' || value === null) return false
  const { version, items, stages, types, topics } = value as Partial<Board>
  const lists: unknown[] = [items, stages, types, topics === undefined ? [] : topics]
  return version === 1 && lists.every(Array.isArray)
}

function parseHistoryLine(text: string): BoardHistoryLine | undefined {
  try {
    return JSON.parse(text) as BoardHistoryLine
  } catch {
    return undefined
  }
}

function imageFile(mediaType: string): string {
  const file = `${crypto.randomUUID()}.${mediaType.replace('image/', '')}`
  if (imageMime(file) !== mediaType) throw new Error(`Not an image: ${mediaType}`)
  return file
}

const BLOCKED_ACTION = boardStatusAction('blocked')

export class BoardJsonStore implements BoardStore {
  private readonly folders: ProjectFolders
  private readonly latest = new Map<string, Board>()
  private readonly files = new Map<string, BackgroundFile>()

  public constructor(root: string, projectPath: ProjectPathOf = () => undefined) {
    this.folders = new ProjectFolders(root, projectPath)
  }

  public load(projectId: string): Board {
    this.flush()
    const file = join(this.folders.toRead(projectId), 'board.json')
    const loaded = loadJsonFileSync<unknown>(file)
    if (!loaded.present) return freshBoard()
    if (isBoard(loaded.value)) {
      const items = this.withBlockers(projectId, loaded.value.items.map(numberBoardOutputs))
      return { ...loaded.value, topics: loaded.value.topics ?? [], items }
    }
    keepCorruptFileAside(file)
    return freshBoard()
  }

  public save(projectId: string, board: Board): void {
    const path = join(this.folders.toWrite(projectId), 'board.json')
    this.latest.set(projectId, board)
    if (!this.files.has(projectId)) this.files.set(projectId, new BackgroundFile(path, () => JSON.stringify(this.latest.get(projectId)), 0))
    this.files.get(projectId)!.changed()
  }

  public flush(): void {
    for (const file of this.files.values()) file.flush()
  }

  public appendHistory(projectId: string, lines: readonly BoardHistoryLine[]): void {
    appendLines(join(this.folders.toWrite(projectId), 'history.jsonl'), lines.map((l) => JSON.stringify(l) + '\n').join(''))
  }

  public readHistory(projectId: string, itemId: string, limit?: number): BoardHistoryLine[] {
    const raw = this.rawHistory(projectId)
    const lines: BoardHistoryLine[] = []
    for (let i = raw.length - 1; i >= 0 && (limit === undefined || lines.length < limit); i--) {
      const line = raw[i]!.includes(itemId) ? parseHistoryLine(raw[i]!) : undefined
      if (line?.itemId === itemId) lines.push(line)
    }
    return lines
  }

  public saveImages(projectId: string, itemId: string, images: readonly BoardAnswerImage[]): BoardImage[] {
    const folder = join(this.folders.toWrite(projectId), 'images', itemId)
    const drawn = images.map(({ name, mediaType, data }) => ({ file: imageFile(mediaType), name, pixels: Buffer.from(data, 'base64') }))
    if (drawn.length) mkdirSync(folder, { recursive: true })
    return drawn.map(({ file, name, pixels }) => {
      writeFileSync(join(folder, file), pixels)
      return { file, name, size: pixels.length }
    })
  }

  public imagePath(projectId: string, itemId: string, file: string): string {
    return join(this.folders.folder(projectId), 'images', itemId, file)
  }

  public readImage(path: string): PromptImage | undefined {
    const mediaType = imageMime(path)
    return mediaType && existsSync(path) ? { mediaType, data: readFileSync(path, 'base64') } : undefined
  }

  public deleteImages(projectId: string, itemId: string, images?: readonly BoardImage[]): void {
    const paths = images ? images.map(({ file }) => this.imagePath(projectId, itemId, file)) : [this.imagePath(projectId, itemId, '')]
    for (const path of paths) rmSync(path, { recursive: true, force: true })
  }

  private rawHistory(projectId: string): string[] {
    const file = join(this.folders.folder(projectId), 'history.jsonl')
    return existsSync(file) ? readFileSync(file, 'utf8').split('\n') : []
  }

  private withBlockers(projectId: string, items: BoardItem[]): BoardItem[] {
    const unknown = (item: BoardItem): boolean => item.status === 'blocked' && !item.blockedBy
    if (!items.some(unknown)) return items
    const blockers = new Map<string, BoardActor>()
    for (const raw of this.rawHistory(projectId)) {
      const line = raw.includes(BLOCKED_ACTION) ? parseHistoryLine(raw) : undefined
      if (line?.action === BLOCKED_ACTION) blockers.set(line.itemId, line.actor)
    }
    return items.map((item) => (unknown(item) ? { ...item, blockedBy: blockers.get(item.id) } : item))
  }
}
