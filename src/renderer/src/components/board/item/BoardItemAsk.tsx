// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { useRef, useState, type ReactNode } from 'react'
import type { BoardAnswerImage, BoardCommand, BoardItem, BoardRefusal } from '@shared/protocol'
import { boardItemByNumber } from '@shared/board/board-read'
import { useT } from '../../../i18n'
import { cx } from '../../controls/Button'
import { Button } from '../../controls'
import { collectFiles } from '../../composer/collectFiles'
import { Image } from '../../icons'
import { formatBytes } from '../../lib/FileChip'
import { isCmdOrCtrl, isComposing } from '../../lib/keyboard'
import { useBoard, useBoardHost } from '../board-host'
import { BoardPicture } from '../BoardPicture'
import { boardItemDraft, keepBoardItemDraft, useBoardItemDraft } from './board-item-draft'
import { focusItemPage } from './BoardItemRecord'
import { useAnswerImages } from './useAnswerImages'
import { useFileDrop } from './useFileDrop'

const SEND_KEYS = { key: 'Enter', accel: true }

const toSend = ({ name, mediaType, data }: BoardAnswerImage): BoardAnswerImage => ({ name, mediaType, data })

const imageSize = (data: string): string => formatBytes(Math.round((data.length * 3) / 4))

type AskState = 'new' | 'open' | 'closed'

interface FieldProps {
  item: BoardItem
  draftKey: string
  ask: string
  send: string
  tip?: string | undefined
  over?: string | undefined
  command: (words: string, seen: BoardItem) => BoardCommand
  onSent?: (() => void) | undefined
}

function Field({ item, draftKey, ask, send, tip = send, over, command, onSent, opened, onClose }: FieldProps & { opened: boolean; onClose: (to: AskState) => void }) {
  const t = useT()
  const host = useBoardHost()
  const askBoard = useBoard((s) => s.askBoard)
  const [refused, setRefused] = useState<BoardRefusal>()
  const { words, images, seen } = useBoardItemDraft(draftKey) ?? { words: '', images: [], seen: item }
  const text = useRef<HTMLTextAreaElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const pictures = useAnswerImages(draftKey, item, () => text.current !== null)
  const add = (files: File[]): void => {
    setRefused(undefined)
    void pictures.add(files).then(() => text.current?.focus())
  }
  const remove = (id: string): void => {
    pictures.remove(id)
    text.current!.focus()
  }
  const dragging = useFileDrop(text, add)
  const ready = !over && !pictures.reading && (words.trim().length > 0 || images.length > 0)
  const why = over ?? (refused?.reason === 'block_changed' ? t('board-item.reply.blockedAgain') : refused?.message) ?? pictures.cant
  const submit = async (from: HTMLElement): Promise<void> => {
    if (!ready) return
    const page = from.closest<HTMLElement>('.bdi')!
    const result = await askBoard(command(words, seen), images.length ? images.map(toSend) : undefined)
    if (result?.ok) {
      focusItemPage(page)
      onSent?.()
      return onClose('new')
    }
    setRefused(result?.refusal)
    const draft = boardItemDraft(draftKey)
    const latest = boardItemByNumber(host.board()!, item.number)
    if (draft && latest?.blockedBy) keepBoardItemDraft(draftKey, { ...draft, seen: latest })
  }
  return (
    <div
      className="bdi-field"
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || isComposing(e)) return
        e.preventDefault()
        onClose('closed')
      }}
    >
      <div className={cx('field bdi-in', dragging && 'drag-over')}>
        {images.length > 0 && (
          <div className="bd-pics">
            {images.map((a) => (
              <BoardPicture key={a.id} name={a.name} url={a.url} size={imageSize(a.data)} open={() => host.openImage(a.name, a.url)} remove={() => remove(a.id)} />
            ))}
          </div>
        )}
        <textarea
          ref={text}
          autoFocus={opened}
          aria-label={ask}
          placeholder={ask}
          value={words}
          onChange={(e) => {
            setRefused(undefined)
            pictures.settle()
            keepBoardItemDraft(draftKey, { words: e.target.value, images, seen: words || images.length ? seen : item })
          }}
          onPaste={(e) => {
            const files = collectFiles(e.clipboardData)
            if (!files.length) return
            e.preventDefault()
            add(files)
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || !isCmdOrCtrl(e)) return
            e.preventDefault()
            void submit(e.currentTarget)
          }}
        />
      </div>
      {why && (
        <p className="bdi-cant" role="status">
          {why}
        </p>
      )}
      <div className="bdi-row">
        <Button variant="primary" disabled={!ready} tip={tip} keys={SEND_KEYS} onClick={(e) => void submit(e.currentTarget)}>
          {send}
        </Button>
        <Button onClick={() => onClose('closed')}>{t('common.cancel')}</Button>
        <button className="bd-act bdi-addpic" aria-label={t('board-item.images.add')} data-tip={t('board-item.images.add')} onClick={() => picker.current!.click()}>
          <Image />
        </button>
        <input
          ref={picker}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            add([...(e.target.files ?? [])])
            e.target.value = ''
          }}
        />
      </div>
    </div>
  )
}

export interface BoardItemAskProps extends FieldProps {
  open: string
  openVariant?: 'primary' | 'default'
  children?: ReactNode
}

export function BoardItemAsk({ open, openVariant = 'default', children, ...field }: BoardItemAskProps) {
  const [is, setIs] = useState<AskState>('new')
  const written = useBoardItemDraft(field.draftKey) !== undefined
  const close = (to: AskState): void => {
    keepBoardItemDraft(field.draftKey, undefined)
    setIs(to)
  }
  if (is === 'open' || written) return <Field {...field} opened={is === 'open'} onClose={close} />
  return (
    <div className="bdi-acts">
      {children}
      <Button variant={openVariant} autoFocus={is === 'closed'} tip={field.tip} onClick={() => setIs('open')}>
        {open}
      </Button>
    </div>
  )
}
