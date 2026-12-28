// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { app } from 'electron'
import { join } from 'path'
import { existsSync, mkdirSync } from 'fs'
import {
  DEFAULT_WORKSPACE_ID,
  type ExternalEngine,
  type Group,
  type PlanUsageSample,
  type Project,
  type ProjectLink,
  type Session,
  type Workspace,
  type WorkspaceTabs
} from '@shared/protocol'
import type { CachedPlanUsage } from '../ports/plan-usage-cache-store'
import { migrateStore, withoutEphemeralWorkflowTier } from './store-migration'
import { SettingsStore } from './settings-store'
import { SessionsStore } from './sessions'
import { ProjectsStore } from './projects'
import { ProjectLinksStore } from './project-links'
import { WorkspacesStore } from './workspaces'
import { GroupsStore } from './groups'
import { PoliciesStore, type PermissionPolicy } from './policies'
import { BrowserSitesStore, type BrowserSiteGrant } from './browser-sites-store'
import { BrowserHistoryStore } from './browser-history-store'
import { WorktreesMetaStore, type PersistedWorktree } from './worktrees-meta'
import { PlanUsageCacheStore } from './plan-usage-cache'
import { EngineLimitHistoryStore } from './engine-limit-history-store'
import { NearLimitLedgerStore } from './near-limit-ledger'
import { GuidedCodexThreadsStore } from './guided-codex-threads'
import type { NearLimitWarned } from '../ports/near-limit-ledger'
import { loadJsonFileSync } from '../platform/atomic-write'
import { BackgroundFile } from './background-file'

export type { PermissionPolicy } from './policies'
export type { PersistedWorktree } from './worktrees-meta'

export interface StoreShape {
  projects: Project[]
  sessions: Session[]
  groups: Group[]
  workspaces: Workspace[]
  workspaceTabs: WorkspaceTabs
  projectLinks: ProjectLink[]
  permissionPolicies: PermissionPolicy[]
  browserSiteGrants: BrowserSiteGrant[]
  hiddenAgentSessionIds: string[]
  settings: Record<string, unknown>
  worktrees: PersistedWorktree[]
  lastPlanUsage?: CachedPlanUsage
  planUsageHistory?: PlanUsageSample[]
  engineLimitHistory?: Partial<Record<ExternalEngine, PlanUsageSample[]>>
  nearLimitWarned?: NearLimitWarned[]
  guidedCodexThreads?: string[]
}

export interface Persistence {
  readonly data: StoreShape
  flush(): void
  withBatch<T>(fn: () => T): T
}

const EMPTY: StoreShape = {
  projects: [],
  sessions: [],
  groups: [],
  workspaces: [],
  workspaceTabs: { openIds: [DEFAULT_WORKSPACE_ID], activeId: DEFAULT_WORKSPACE_ID },
  projectLinks: [],
  permissionPolicies: [],
  browserSiteGrants: [],
  hiddenAgentSessionIds: [],
  settings: {},
  worktrees: []
}

const FLUSH_DELAY_MS = 250

class JsonFileStore implements Persistence {
  private readonly path: string
  private readonly file: BackgroundFile
  public readonly data: StoreShape
  private batchDepth = 0

  public constructor() {
    const dir = app.getPath('userData')
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
    this.path = join(dir, 'app.json')
    this.data = this.load()
    this.file = new BackgroundFile(this.path, () => JSON.stringify(withoutEphemeralWorkflowTier(this.data)), FLUSH_DELAY_MS)
    if (migrateStore(this.data)) this.file.changed()
    this.file.flush()
    process.on('exit', () => this.file.flush())
  }

  private load(): StoreShape {
    const loaded = loadJsonFileSync<Partial<StoreShape>>(this.path)
    if (loaded.present) return { ...EMPTY, ...loaded.value }
    return structuredClone(EMPTY)
  }

  public flush(): void {
    this.file.changed()
  }

  public withBatch<T>(fn: () => T): T {
    this.batchDepth++
    try {
      return fn()
    } finally {
      this.batchDepth--
      if (this.batchDepth === 0) this.file.flush()
    }
  }
}

export interface Stores {
  settings: SettingsStore
  sessions: SessionsStore
  projects: ProjectsStore
  projectLinks: ProjectLinksStore
  workspaces: WorkspacesStore
  groups: GroupsStore
  policies: PoliciesStore
  browserSites: BrowserSitesStore
  browserHistory: BrowserHistoryStore
  worktreesMeta: WorktreesMetaStore
  planUsageCache: PlanUsageCacheStore
  engineLimitHistory: EngineLimitHistoryStore
  nearLimitLedger: NearLimitLedgerStore
  guidedCodexThreads: GuidedCodexThreadsStore
}

export function createStores(): Stores {
  const persist = new JsonFileStore()
  const settings = new SettingsStore(persist)
  const sessions = new SessionsStore(persist, (id) => settings.dropEphemeralEffort(id), () => settings.getSettings())
  sessions.stampUnstamped()
  return {
    settings,
    sessions,
    projects: new ProjectsStore(persist),
    projectLinks: new ProjectLinksStore(persist),
    workspaces: new WorkspacesStore(persist),
    groups: new GroupsStore(persist),
    policies: new PoliciesStore(persist),
    browserSites: new BrowserSitesStore(persist),
    browserHistory: new BrowserHistoryStore(app.getPath('userData')),
    worktreesMeta: new WorktreesMetaStore(persist),
    planUsageCache: new PlanUsageCacheStore(persist),
    engineLimitHistory: new EngineLimitHistoryStore(persist),
    nearLimitLedger: new NearLimitLedgerStore(persist),
    guidedCodexThreads: new GuidedCodexThreadsStore(persist)
  }
}
