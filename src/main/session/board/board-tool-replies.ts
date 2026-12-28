// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { z } from 'zod'
import type { Board, BoardCommand, BoardItem } from '@shared/protocol'
import { boardActorName, boardItemByNumber, boardItemReviewer, boardItemState, boardStageName, boardStageRecord, boardTypeOf, sameName } from '@shared/board/board-read'
import { applyBoardTool, boardStageIdOf, boardTypeIdOf, type BoardCaller } from './board-tool-call'
import type { REVIEW_SHAPE, UPDATE_SHAPE } from './board-tool-defs'
import { BOARD_STATUS_WORDS, boardStageLines, boardStatusUnderHold } from './board-tool-text'
import { BOARD_TEXT_FIELDS, boardUserTextReplaced } from './board-user-text'

type UpdateArgs = z.infer<z.ZodObject<typeof UPDATE_SHAPE>>

type SetStatus = Extract<BoardCommand, { op: 'set_status' }>['status']

type ChangeArgs = Omit<UpdateArgs, 'status'> & { op: Exclude<UpdateArgs['op'], 'assign' | 'move_back' | 'edit'>; status?: SetStatus | undefined }

const quote = (text: string): string => JSON.stringify(text)

const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`

function currentStageName(caller: BoardCaller, itemNumber: number): string {
  const board = caller.core.get(caller.projectId)
  const item = boardItemByNumber(board, itemNumber)
  return item ? boardStageName(board, item.stageId) : ''
}

function whereNow(board: Board, itemNumber: number): string {
  const item = boardItemByNumber(board, itemNumber)
  if (!item || item.closed) return 'it is done.'
  if (item.status !== 'in_review') return `it moved to ${boardStageName(board, item.stageId)}.`
  return `it is ${BOARD_STATUS_WORDS[boardItemState(board, item)]} by ${boardActorName(boardItemReviewer(board, item))}.`
}

function withStage(board: Board, itemNumber: number, text: string): string {
  const item = boardItemByNumber(board, itemNumber)
  return [text, ...(item ? boardStageLines(board, item) : [])].join('\n')
}

const stageArg = (board: Board, stage: string | undefined): string | undefined => (stage === undefined ? undefined : boardStageIdOf(board, stage))

function outputStageName(board: Board, itemNumber: number, output: number | undefined): string {
  const stages = Object.entries(boardItemByNumber(board, itemNumber)?.stages ?? {})
  const [stageId = ''] = stages.find(([, record]) => record.outputs.some((o) => o.n === output)) ?? []
  return boardStageName(board, stageId)
}

function assignReply(caller: BoardCaller, itemNumber: number, session: string | undefined): string {
  if (session === undefined) return 'Error: op assign needs a session: its name or id.'
  const sessions = caller.projectSessions()
  const byId = sessions.find((s) => s.id === session)
  const named = byId ? [byId] : sessions.filter((s) => sameName(s.title, session))
  const [only, ...others] = named
  if (!only) return `This project has no session ${quote(session)}.`
  if (others.length > 0)
    return `Several sessions in this project are named ${quote(session)}. Give the id of the one you mean: ${named.map((s) => s.id).join(', ')}.`
  const holder = { kind: 'session' as const, sessionId: only.id, name: only.title }
  return applyBoardTool(caller, { op: 'assign', itemNumber, holder }, (board) =>
    withStage(board, itemNumber, `Assigned #${itemNumber} to ${quote(holder.name)}.\nThe board didn't tell it.`)
  )
}

function moveBackReply(caller: BoardCaller, { number, stage = '', reason = '' }: UpdateArgs): string {
  const toStageId = boardStageIdOf(caller.core.get(caller.projectId), stage)
  return applyBoardTool(
    caller,
    { op: 'move_back', itemNumber: number, toStageId, reason },
    (board) => `Moved #${number} back to ${boardStageName(board, toStageId)}: ${quote(reason)}.\nIt is To do and nobody holds it. The board told nobody.`
  )
}

function retypedLines(board: Board, before: BoardItem, after: BoardItem): string[] {
  if (before.typeId === after.typeId) return []
  const stage = boardStageName(board, after.stageId)
  return [before.stageId === after.stageId ? `It stays in ${stage}.` : `It moved to ${stage}: To do, and nobody holds it.`]
}

function editReply(caller: BoardCaller, { number, title, description, type }: UpdateArgs): string {
  if (title === undefined && description === undefined && type === undefined) return 'Error: op edit needs a title, a description or a type.'
  const { core, projectId } = caller
  const was = core.get(projectId)
  const before = boardItemByNumber(was, number)
  const history = before ? core.history(projectId, before.id) : []
  const typeId = type === undefined ? undefined : boardTypeIdOf(was, type)
  return applyBoardTool(caller, { op: 'edit', itemNumber: number, title, description, typeId }, (board) => {
    const after = boardItemByNumber(board, number)
    if (!before || !after) return ''
    const changed = BOARD_TEXT_FIELDS.filter((field) => before[field] !== after[field])
    const moved = retypedLines(board, before, after)
    const what = [...(changed.length ? [changed.join(' and ')] : []), ...(moved.length ? [`type, now ${quote(boardTypeOf(board, after)!.name)}`] : [])]
    if (what.length === 0) return `#${number} already says that, so nothing changed.`
    return [`Edited #${number}: ${what.join('; ')}.`, ...moved, ...boardUserTextReplaced(before, history, changed)].join('\n')
  })
}

function updateCommand(board: Board, a: ChangeArgs): BoardCommand {
  const itemNumber = a.number
  switch (a.op) {
    case 'take':
      return { op: 'take', itemNumber }
    case 'give_up':
      return { op: 'give_up', itemNumber }
    case 'status':
      return { op: 'set_status', itemNumber, status: a.status ?? 'in_progress', reason: a.reason }
    case 'put_on_hold':
      return { op: 'put_on_hold', itemNumber, reason: a.reason }
    case 'take_off_hold':
      return { op: 'take_off_hold', itemNumber }
    case 'note':
      return { op: 'note', itemNumber, outputs: a.outputs ?? [], stageId: stageArg(board, a.stage) }
    case 'remove_output':
      return { op: 'remove_output', itemNumber, outputs: a.output === undefined ? [] : [a.output] }
    case 'skip':
      return { op: 'skip', itemNumber, stageId: boardStageIdOf(board, a.stage ?? ''), reason: a.reason ?? '' }
  }
}

function statusSet({ number, op, status = 'in_progress', reason }: ChangeArgs): string {
  const is = op === 'put_on_hold' ? 'on_hold' : status
  const why = is === 'on_hold' || is === 'blocked' ? reason?.trim() : undefined
  return `#${number} is ${BOARD_STATUS_WORDS[is]}${why ? `: ${quote(why)}` : ''}.`
}

function startedReply(a: ChangeArgs, before: Board, board: Board): string {
  const took = !boardItemByNumber(before, a.number)?.holder
  return withStage(board, a.number, took ? `#${a.number} is In progress, and you now hold it.` : statusSet(a))
}

function gaveUpReply(n: number, before: Board): string {
  return `You no longer hold #${n}.${boardItemByNumber(before, n)?.status === 'in_progress' ? ' It is To do.' : ''}`
}

function updateDone(a: ChangeArgs, before: Board, board: Board): string {
  const n = a.number
  switch (a.op) {
    case 'take':
      return withStage(board, n, `You hold #${n}.`)
    case 'give_up':
      return gaveUpReply(n, before)
    case 'status':
      return a.status === 'in_progress' ? startedReply(a, before, board) : statusSet(a)
    case 'put_on_hold':
      return statusSet(a)
    case 'take_off_hold':
      return `Took #${n} off hold.\nIt is ${boardStatusUnderHold(board, boardItemByNumber(board, n)!)}`
    case 'note':
      return `Noted ${plural(a.outputs?.length ?? 0, 'output')} on #${n} in ${boardStageName(board, stageArg(board, a.stage) ?? boardItemByNumber(board, n)?.stageId ?? '')}.`
    case 'remove_output':
      return `Removed output ${a.output} from #${n} in ${outputStageName(before, n, a.output)}.`
    case 'skip':
      return `Skipped ${boardStageName(board, boardStageIdOf(board, a.stage ?? ''))} on #${n}: ${quote(a.reason ?? '')}.`
  }
}

export function updateReply(caller: BoardCaller, a: UpdateArgs): string {
  const { op, status } = a
  if (op === 'assign') return assignReply(caller, a.number, a.session)
  if (op === 'move_back') return moveBackReply(caller, a)
  if (op === 'edit') return editReply(caller, a)
  if (op === 'status' && status === undefined) return 'Error: op status needs a status: todo, in_progress, waiting_for_approval or blocked.'
  if (op === 'remove_output' && a.output === undefined) return 'Error: op remove_output needs an output: its number in board_read.'
  if (op === 'status' && status === 'waiting_for_approval') return finishReply(caller, a, 'ask_approval')
  const before = caller.core.get(caller.projectId)
  const change: ChangeArgs = { ...a, op, status: status === 'waiting_for_approval' ? undefined : status }
  return applyBoardTool(caller, updateCommand(before, change), (board) => updateDone(change, before, board))
}

function wasAsked(board: Board, itemNumber: number): boolean {
  const item = boardItemByNumber(board, itemNumber)
  return item?.status === 'in_review' && !!boardStageRecord(item, item.stageId).asked
}

export function finishReply(caller: BoardCaller, { number, outputs = [] }: Pick<UpdateArgs, 'number' | 'outputs'>, op: 'finish' | 'ask_approval' = 'finish'): string {
  const stage = currentStageName(caller, number)
  return applyBoardTool(caller, { op, itemNumber: number, outputs }, (board) => {
    caller.submitted(number)
    const did = wasAsked(board, number) ? 'Asked for approval of' : 'Finished'
    return withStage(board, number, `${did} ${stage} on #${number}: ${whereNow(board, number)}`)
  })
}

export function reviewReply(caller: BoardCaller, a: z.infer<z.ZodObject<typeof REVIEW_SHAPE>>): string {
  const stage = currentStageName(caller, a.number)
  if (a.verdict === 'send_back') {
    const command: BoardCommand = { op: 'send_back', itemNumber: a.number, comment: a.comment ?? '' }
    return applyBoardTool(caller, command, () => `Sent ${stage} on #${a.number} back.`)
  }
  const command: BoardCommand = { op: 'approve', itemNumber: a.number, comment: a.comment }
  return applyBoardTool(caller, command, (board) => `Approved ${stage} on #${a.number}: ${whereNow(board, a.number)}`)
}
