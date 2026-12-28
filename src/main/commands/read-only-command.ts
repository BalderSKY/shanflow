// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
import { harmlessFlags, type Word } from './read-only-flags'
import { windowsCommands } from './read-only-windows'

const READERS = new Set(['ls', 'cat', 'head', 'tail', 'wc', 'nl', 'grep', 'egrep', 'fgrep', 'rg', 'find', 'tree', 'stat', 'du', 'pwd', 'echo', 'sort', 'cut', 'tr', 'basename', 'dirname', 'realpath', 'sed', 'git'])
const GIT_READS = new Set(['grep', 'log', 'show', 'diff', 'status', 'ls-files', 'blame', 'rev-parse'])
const QUIET = /(^|\s)2>(\/dev\/null|&1)(?=\s|$|[|;&])/g
const LEADS_OUT = /(^|\/)\.[^/]*[*?[]|\*\*|^~[^/]/
const WILD = /[*?[]/g
const SPLIT_LINE = /\\\r?\n/

type Inside = (path: string, glob?: boolean) => boolean

export function readOnlyCommand(line: string, inside: Inside, platform: NodeJS.Platform = process.platform): boolean {
  if (SPLIT_LINE.test(line)) return false
  const commands = platform === 'win32' ? windowsCommands(line) : commandsOf(line.replace(QUIET, '$1'))
  return !!commands?.length && commands.every((words) => reads(words, inside))
}

function reads(words: Word[], inside: Inside): boolean {
  const [name, ...args] = words.map((w) => w.text)
  if (!name || !READERS.has(name)) return false
  if (name === 'git' && !GIT_READS.has(args[0] ?? '')) return false
  if (name === 'sed' && !(args[0] === '-n' && /^\d+(,\d+)?p$/.test(args[1] ?? '') && !args.slice(2).some((a) => a.startsWith('-')))) return false
  if (!harmlessFlags(name, words.slice(1))) return false
  return words.every((w) => globStays(w, inside)) && args.every((a) => pathsIn(a).every((p) => inside(p)))
}

function globStays({ text, glob }: Word, inside: Inside): boolean {
  if (LEADS_OUT.test(glob)) return false
  const wild = glob.match(WILD)?.length ?? 0
  return !wild || (wild === text.match(WILD)?.length && inside(text, true))
}

function pathsIn(word: string): string[] {
  const paths = [word]
  const eq = word.indexOf('=')
  if (eq >= 0) paths.push(word.slice(eq + 1))
  const at = word.search(/[/~]/)
  if (word.startsWith('-') && at > 0) paths.push(word.slice(at))
  return paths.filter(Boolean)
}

function commandsOf(line: string): Word[][] | undefined {
  return new Splitter(line).run()
}

class Splitter {
  private readonly commands: Word[][] = []
  private words: Word[] = []
  private word: Word | undefined
  private plain = true
  private quote = ''

  public constructor(private readonly line: string) {}

  public run(): Word[][] | undefined {
    for (let i = 0; i < this.line.length && this.plain; i++) i = this.quote ? this.quoted(i) : this.bare(i)
    if (this.quote || !this.plain) return undefined
    this.next()
    return this.commands.every((w) => w.length) ? this.commands : undefined
  }

  private quoted(i: number): number {
    const c = this.line[i]!
    const after = this.line[i + 1] ?? ''
    const double = this.quote === '"'
    if (c === this.quote) this.quote = ''
    else if (double && (c === '$' || c === '`')) this.plain = false
    else if (double && c === '\\' && '$`"\\'.includes(after)) return this.add(after), i + 1
    else this.add(c)
    return i
  }

  private bare(i: number): number {
    const c = this.line[i]!
    if (c === '|' || c === '&') return this.join(i)
    if (c === '\\') return this.add(this.line[i + 1] ?? ''), i + 1
    if (c === "'" || c === '"') this.quote = c
    if (c === ' ' || c === '\t') this.end()
    else if (c === ';') this.next()
    else if ('$`()<>{}#\n\r'.includes(c)) this.plain = false
    else this.add(this.quote ? '' : c, !this.quote)
    return i
  }

  private join(i: number): number {
    const c = this.line[i]
    const doubled = this.line[i + 1] === c
    if (c === '&' && !doubled) this.plain = false
    this.next()
    return doubled ? i + 1 : i
  }

  private add(text: string, unquoted = false): void {
    this.word ??= { text: '', glob: '' }
    this.word.text += text
    if (unquoted) this.word.glob += text
  }

  private end(): void {
    if (this.word) this.words.push(this.word)
    this.word = undefined
  }

  private next(): void {
    this.end()
    this.commands.push(this.words)
    this.words = []
  }
}
