// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { BoardImageFile, BoardReviewNote } from '@shared/protocol'
import type { BoardReviewEnded } from '@shared/board/board-rules'
import type { Ports } from '../../ports'
import type { MessageHub } from '../messaging/messaging-delivery'

export interface BoardReviewAnswerDeps {
  readonly messages: Pick<MessageHub, 'deliverBoardReview'>
  readonly ports: Pick<Ports, 'sessionStore'>
}

const IN_PROGRESS = "It's In progress again."

const quote = (text: string): string => JSON.stringify(text)

function reviewWords(ended: BoardReviewEnded): string {
  const item = `#${ended.itemNumber} ${quote(ended.itemTitle)}`
  if (ended.verdict === 'replied')
    return `The user replied on ${item}, which you marked Blocked. Their reply: ${answerWords(ended)}. ${IN_PROGRESS}`
  const who = ended.by.kind === 'user' ? 'The user' : ended.by.name
  const verb = ended.verdict === 'approved' ? 'approved' : 'sent back'
  const next = ended.nextStageName ? `It moved to ${ended.nextStageName}, To do.` : "It's done."
  return `${who} ${verb} ${ended.stageName} on ${item}.${commentWords(ended)} ${ended.verdict === 'sent_back' ? IN_PROGRESS : next}`
}

function commentWords(ended: BoardReviewEnded): string {
  const { by, comment, images } = ended
  if (by.kind === 'user') return comment || images ? ` Their comment: ${answerWords(ended)}.` : ''
  return comment ? ` ${by.name}'s comment: ${quote(comment)}.` : ''
}

function answerWords({ comment, images }: BoardReviewEnded): string {
  const count = images && `${images.length} ${images.length === 1 ? 'image' : 'images'}`
  if (!comment) return count ?? ''
  return `"${comment}"${count ? ` (${count})` : ''}`
}

function reviewNote(ended: BoardReviewEnded, images: readonly BoardImageFile[]): BoardReviewNote {
  return {
    itemNumber: ended.itemNumber,
    stageName: ended.stageName,
    verdict: ended.verdict,
    by: ended.by,
    ...(ended.nextStageName ? { nextStage: ended.nextStageName } : {}),
    ...(ended.comment ? { comment: ended.comment } : {}),
    ...(images.length ? { images: images.map(({ name, path }) => ({ name, path })) } : {})
  }
}

export function answerBoardReview(deps: BoardReviewAnswerDeps, ended: BoardReviewEnded, images: readonly BoardImageFile[]): string | undefined {
  const told = ended.tell.kind === 'session' ? deps.ports.sessionStore.getSession(ended.tell.sessionId) : undefined
  if (!told || told.archived) return undefined
  deps.messages.deliverBoardReview(told.id, { words: reviewWords(ended), note: reviewNote(ended, images) })
  return told.title
}
