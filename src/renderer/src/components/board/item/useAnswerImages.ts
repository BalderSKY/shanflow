// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useState } from 'react'
import { ATTACHMENT_MAX_BYTES, type BoardItem } from '@shared/protocol'
import { useT, type T } from '../../../i18n'
import { readImage, type Attachment } from '../../composer/image'
import { boardItemDraft, keepBoardItemDraft } from './board-item-draft'

const MB = 1024 * 1024

async function readAnswerImages(t: T, files: readonly File[]): Promise<{ read: Attachment[]; cant: string | undefined }> {
  const images = files.filter((f) => f.type.startsWith('image/'))
  const big = images.find((f) => f.size > ATTACHMENT_MAX_BYTES)
  const fitting = images.filter((f) => f.size <= ATTACHMENT_MAX_BYTES)
  const read = (await Promise.all(fitting.map(readImage))).filter((a) => a !== null)
  if (images.length < files.length) return { read, cant: t('board-item.images.only') }
  if (big) return { read, cant: t('composer.attach.tooLarge', { name: big.name, mb: String(ATTACHMENT_MAX_BYTES / MB) }) }
  return { read, cant: read.length < fitting.length ? t('composer.attach.badImage') : undefined }
}

export interface AnswerImages {
  readonly cant: string | undefined
  readonly reading: boolean
  add(files: readonly File[]): Promise<void>
  remove(id: string): void
  settle(): void
}

export function useAnswerImages(draftKey: string, item: BoardItem, isOpen: () => boolean): AnswerImages {
  const t = useT()
  const [cant, setCant] = useState<string>()
  const [reading, setReading] = useState(0)
  const draft = (): NonNullable<ReturnType<typeof boardItemDraft>> => boardItemDraft(draftKey) ?? { words: '', images: [], seen: item }
  return {
    cant,
    reading: reading > 0,
    add: async (files) => {
      setReading((n) => n + 1)
      const got = await readAnswerImages(t, files)
      setReading((n) => n - 1)
      if (!isOpen()) return
      setCant(got.cant)
      if (got.read.length) keepBoardItemDraft(draftKey, { ...draft(), images: [...draft().images, ...got.read] })
    },
    remove: (id) => keepBoardItemDraft(draftKey, { ...draft(), images: draft().images.filter((a) => a.id !== id) }),
    settle: () => setCant(undefined)
  }
}
