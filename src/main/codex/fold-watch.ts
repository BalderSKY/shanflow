// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import type { RpcConnection } from './server/rpc'

export class FoldWatch {
  public readonly dispose: () => void
  private folded = false
  private answered = false
  private settled = false

  public constructor(rpc: RpcConnection, threadId: string, clientId: string) {
    this.dispose = rpc.onNotification((n) => {
      if (n.method !== 'item/started' || n.params.threadId !== threadId) return
      if (n.params.item.type === 'userMessage') this.folded ||= n.params.item.clientId === clientId
      else if (n.params.item.type === 'agentMessage') this.answered ||= this.folded
    })
  }

  public ended(): void {
    this.settled = true
  }

  public needsResend(): boolean {
    return this.settled && !this.answered
  }
}
