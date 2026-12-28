// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useEffect, useState } from 'react'
import type { BoardActor, BoardImage, BoardImageFile, BoardStageRecord } from '@shared/protocol'
import { useT } from '../../../i18n'
import { formatBytes } from '../../lib/FileChip'
import { relTime } from '../../lib/rel-time'
import { useLocalImage } from '../../thread/prose/useLocalImage'
import { useBoardHost } from '../board-host'
import { BoardPicture } from '../BoardPicture'
import { BoardProse } from '../BoardProse'
import { boardStageQuotes } from './board-item-stages'

export function useActorName(): (actor: BoardActor) => string {
  const t = useT()
  return (actor) => (actor.kind === 'user' ? t('board.you') : actor.name)
}

function useImageFiles(itemNumber: number, count: number): BoardImageFile[] {
  const { projectId } = useBoardHost()
  const [files, setFiles] = useState<BoardImageFile[]>([])
  useEffect(() => {
    if (!projectId || !count) return
    let live = true
    void window.api.boardImages(projectId, itemNumber).then((found) => live && setFiles(found))
    return () => {
      live = false
    }
  }, [projectId, itemNumber, count])
  return files
}

function SentPicture({ image: { name, size }, path }: { image: BoardImage; path: string | undefined }) {
  const host = useBoardHost()
  const url = useLocalImage(path) ?? undefined
  return <BoardPicture name={name} size={formatBytes(size)} url={url} open={url ? () => host.openImage(name, url) : undefined} />
}

export function BoardItemQuotes({ itemNumber, record, now }: { itemNumber: number; record: BoardStageRecord; now: number }) {
  const t = useT()
  const nameOf = useActorName()
  const quotes = boardStageQuotes(record)
  const files = useImageFiles(itemNumber, quotes.reduce((n, { images }) => n + images.length, 0))
  return quotes.map(({ did, by, at, words, images }) => (
    <blockquote key={at} className="bdi-quote">
      {images.length > 0 && (
        <div className="bd-pics">
          {images.map((image) => (
            <SentPicture key={image.file} image={image} path={files.find(({ file }) => file === image.file)?.path} />
          ))}
        </div>
      )}
      {words && <BoardProse text={words} />}
      <div className="bdi-by">{t(`board-item.note.${did}`, { name: nameOf(by), time: relTime(at, now) })}</div>
    </blockquote>
  ))
}
