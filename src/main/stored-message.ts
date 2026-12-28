// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
const ARG = String.raw`(?:[^\s"']+|"[^"]*"|'[^']*')`
const GIT_SETTING = String.raw`(?:user\.\w+|commit\.gpgsign|core\.fsmonitor)`

const STORES = [
  {
    command: new RegExp(
      String.raw`^(?:/usr/bin/)?git(?: -C ${ARG}| --no-pager| -c ${GIT_SETTING}=${ARG})* (?:commit|tag|merge|stash|notes)(?: |$)`
    ),
    flag: /^(?:-[a-zA-Z]*m|--message)$/,
    joined: /^(?:-[a-zA-Z]*m|--message=)["']/,
    stdin: /(?:^| )(?:-[a-zA-Z]*F ?|--file[ =])-$/
  },
  {
    command: /^(?:gh (?:pr|issue|release)|glab (?:mr|issue|release))(?: |$)/,
    flag: /^(?:-[tb]|--title|--body|--description)$/,
    joined: /^--(?:title|body|description)=["']/,
    stdin: /(?:^| )(?:-F ?|--body-file[ =])-$/
  }
]

const AFTER = new Set(
  ['git', '/usr/bin/git', 'gh', 'glab', 'echo', 'cd', 'ls', 'cat', 'head', 'tail', 'grep', 'wc', 'true', 'pwd', 'sleep']
)
const LEADING_WORDS = 12
const RUNS_TEXT =
  /(?<![\w.-])(?:sh|bash|zsh|dash|ksh|fish|eval|source|exec|xargs|trap|alias|function|while|until|for|shell|\w*editor|rebase|submodule|bisect)(?![\w-])|\$[~^=]*_(?!\w)/i

const SKIP = /(?:[ \t]|\\\n)+|(?:&>|\d*>{1,2})[ \t]*(?:\/dev\/null|&\d)(?=[\s;&|]|$)|#[^\n"'`\\<]*(?=\n|$)/y
const STOP = /\n|;|&&?|\|\|?/y
const HEREDOC = /<<[ \t]*(["'])(\w+)\1(?=[\s;&|]|$)/y

const BARE = /(?:[^\s"'`\\$(){}<>;&|@\u2018-\u201f]|@(?!["'])|\$(?![({"']))+/y
const SINGLE = /'[^'\u2018-\u201b]*'/y
const DOUBLE = /"(?:[^"\\`$\u201c-\u201f]|\$(?![({])|\\(?!["\n]|\$[({])[^])*"/y
const FROM_CAT = /"\$\(cat <<[ \t]*(["'])(\w+)\1\n((?:(?!\2\n).*\n)*)\2\n\s*\)"/y

const closesEarly = (body: string): boolean => body.replace(/\([^()"'`\\\n]*\)/g, '').includes(')')

class MessageScan {
  private at = 0
  private out = ''
  private words: string[] = []
  private store: (typeof STORES)[number] | undefined
  private readsStdin = false
  private stored = false
  private looseQuotes = false
  private heredoc: string | undefined

  public constructor(private readonly text: string) {}

  public run(): string | undefined {
    while (this.at < this.text.length) {
      if (!(this.copy(SKIP) || this.stop() || this.openHeredoc() || this.word())) return undefined
    }
    return this.heredoc || RUNS_TEXT.test(this.out) ? undefined : this.out
  }

  private take(pattern: RegExp): RegExpExecArray | null {
    pattern.lastIndex = this.at
    const found = pattern.exec(this.text)
    if (found) this.at = pattern.lastIndex
    return found
  }

  private copy(pattern: RegExp): RegExpExecArray | null {
    const found = this.take(pattern)
    this.out += found?.[0] ?? ''
    return found
  }

  private stop(): boolean {
    const found = this.copy(STOP)
    if (!found) return false
    this.words = []
    this.store = undefined
    this.readsStdin = false
    return found[0] !== '\n' || !this.heredoc || this.closeHeredoc(this.heredoc)
  }

  private openHeredoc(): boolean {
    if (this.heredoc || this.looseQuotes || !this.readsStdin) return false
    this.heredoc = this.copy(HEREDOC)?.[2]
    this.stored ||= this.heredoc !== undefined
    return this.heredoc !== undefined
  }

  private closeHeredoc(end: string): boolean {
    this.heredoc = undefined
    this.out += end
    return this.take(new RegExp(`(?:(?!${end}(?:\\n|$)).*\\n)*${end}(?=\\n|$)`, 'y')) !== null
  }

  private word(): boolean {
    const start = this.at
    const sure = !this.looseQuotes
    let blank = ''
    for (let part = this.part(); part !== undefined; part = this.part()) blank += part
    const raw = this.text.slice(start, this.at)
    if (!raw || raw.startsWith('#') || !this.mayStart(raw)) return false
    const message = this.isMessage(raw)
    if (message && !sure && blank !== raw) return false
    this.stored ||= message
    this.out += message ? blank : raw
    this.remember(raw)
    return true
  }

  private mayStart(raw: string): boolean {
    return !this.stored || this.words.length > 0 || AFTER.has(raw)
  }

  private isMessage(raw: string): boolean {
    return this.store !== undefined && (this.store.flag.test(this.words.at(-1) ?? '') || this.store.joined.test(raw))
  }

  private remember(raw: string): void {
    const before = this.words.at(-1) ?? ''
    this.words.push(raw)
    if (this.words.length <= LEADING_WORDS) this.store ??= STORES.find((s) => s.command.test(this.words.join(' ')))
    this.readsStdin ||= this.store?.stdin.test(`${before} ${raw}`) ?? false
  }

  private part(): string | undefined {
    const bare = this.take(BARE)
    if (bare) return bare[0]
    if (this.take(SINGLE)) return "''"
    const start = this.at
    const body = this.take(FROM_CAT)?.[3]
    if (body !== undefined && closesEarly(body)) {
      this.at = start
      return undefined
    }
    this.looseQuotes ||= /["'`]/.test(body ?? '')
    if (body !== undefined) return '""'
    return this.take(DOUBLE) ? '""' : undefined
  }
}

export const withoutStoredMessages = (command: string): string => new MessageScan(command).run() ?? command
