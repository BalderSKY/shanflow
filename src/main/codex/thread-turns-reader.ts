// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { logger } from '../platform/logger'
import { classifyRpcError, ConversationUnknownError, errorText, type RpcErrorKind } from './errors'
import { threadUnknown } from './gone-thread'
import { historyFromTurns, type ReplayCtx } from './replay'
import type { Thread } from './server/protocol/v2/Thread'
import type { ThreadTurnsListResponse } from './server/protocol/v2/ThreadTurnsListResponse'
import type { Turn } from './server/protocol/v2/Turn'
import { REPLY_TOO_LARGE, RpcError, type RpcConnection } from './server/rpc'
import type { ChildReads } from './subagent-history'

export type RootTurns = Pick<Thread, 'cwd' | 'turns'>

export const MAX_HISTORY = 2000
const TURNS_PAGE = 50
const READ_FALLBACK: ReadonlySet<RpcErrorKind> = new Set(['not-loaded', 'not-found'])

const log = logger('codex/history')

export class ThreadTurnsReader implements ChildReads {
  public constructor(private readonly rpc: RpcConnection) {}

  public async root(threadId: string, partials: Record<string, string>, full: boolean): Promise<RootTurns> {
    let file: string | null = null
    try {
      const { thread } = await this.rpc.request('thread/read', { threadId })
      file = thread.path
      return { cwd: thread.cwd, turns: await this.paged(threadId, full ? undefined : { cwd: thread.cwd, partials }) }
    } catch (err) {
      if (classifyRpcError(err) === 'rollout-missing' && threadUnknown(err, file)) throw new ConversationUnknownError(threadId)
      if (!READ_FALLBACK.has(classifyRpcError(err))) throw err
      log.info(`paged read of ${threadId} failed: ${errorText(err)}; reading the rollout instead`)
      const { thread } = await this.rpc.request('thread/read', { threadId, includeTurns: true })
      return { cwd: thread.cwd, turns: thread.turns }
    }
  }

  public async turns(threadId: string): Promise<Turn[]> {
    try {
      return await this.paged(threadId, undefined)
    } catch (err) {
      if (!READ_FALLBACK.has(classifyRpcError(err))) throw err
      return (await this.rpc.request('thread/read', { threadId, includeTurns: true })).thread.turns
    }
  }

  public async thread(threadId: string): Promise<Thread> {
    return (await this.rpc.request('thread/read', { threadId })).thread
  }

  public async lastTurn(threadId: string): Promise<Turn | undefined> {
    const page = await this.rpc.request('thread/turns/list', { threadId, itemsView: 'full', sortDirection: 'desc', limit: 1 })
    return page.data[0]
  }

  private async paged(threadId: string, cap: ReplayCtx | undefined): Promise<Turn[]> {
    const pages: Turn[][] = []
    let count = 0
    let cursor: string | null = null
    let limit = TURNS_PAGE
    do {
      const read = await this.page(threadId, cursor, limit)
      const page: ThreadTurnsListResponse = read.page
      limit = read.limit
      const turns = [...page.data].reverse()
      pages.push(turns)
      if (cap) count += historyFromTurns(turns, cap).length
      cursor = page.nextCursor
    } while (cursor !== null && (!cap || count <= MAX_HISTORY))
    return pages.reverse().flat()
  }

  private async page(threadId: string, cursor: string | null, limit: number): Promise<{ page: ThreadTurnsListResponse; limit: number }> {
    try {
      const params = { threadId, itemsView: 'full', sortDirection: 'desc', limit, ...(cursor !== null ? { cursor } : {}) } as const
      return { page: await this.rpc.request('thread/turns/list', params), limit }
    } catch (err) {
      if (limit === 1 || !(err instanceof RpcError) || err.code !== REPLY_TOO_LARGE) throw err
      return this.page(threadId, cursor, Math.max(1, Math.floor(limit / 10)))
    }
  }
}
