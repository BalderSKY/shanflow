// Copyright (c) 2026 Mai Hữu Lợi. Licensed under PolyForm Strict 1.0.0.
interface Flags {
  short: RegExp
  long: ReadonlySet<string>
}

const names = (list: string): ReadonlySet<string> => new Set(list.split(/\s+/))

const GREP: Flags = {
  short: /^-[aAbBcCeEFhHiIlLmnoPqrsTUvwxyzZ\d]+$/,
  long: names(`after-context basic-regexp before-context binary-files byte-offset color colour context count exclude
    exclude-dir extended-regexp files-with-matches files-without-match fixed-strings ignore-case include invert-match
    line-number line-regexp max-count no-filename no-messages null null-data only-matching perl-regexp quiet recursive
    regexp silent text version with-filename word-regexp`)
}
const ALLOWED: Record<string, Flags> = {
  grep: GREP,
  egrep: GREP,
  fgrep: GREP,
  rg: {
    short: /^-([aAbBcCdeEFgHhiIjlmMnNopPqrsStTuUvwx.\d]+|g.+|[tT]\w+)$/,
    long: names(`after-context before-context case-sensitive color column context count count-matches files
      files-with-matches files-without-match fixed-strings glob heading help hidden iglob ignore-case invert-match json
      line-number line-regexp max-columns max-count max-depth max-filesize multiline multiline-dotall no-config
      no-filename no-heading no-ignore no-ignore-vcs no-line-number no-messages null only-matching passthru pcre2
      regexp replace smart-case sort sortr stats text trim type type-list type-not version vimgrep with-filename
      word-regexp`)
  },
  git: {
    short: /^-([aAbBcCdDeEfFgGhHiIklLmMnNopPqrRsStuUvwWxXzZ\d]+|S.+|L\d+,[+-]?\d+(:.*)?|M\d+%)$/,
    long: names(`abbrev abbrev-commit abbrev-ref after after-context all all-match ancestry-path and author
      basic-regexp before before-context binary bisect branch branches break cached cc cherry-pick children color
      column combined compact-summary committer context count date date-order decorate deleted diff-filter dirstat
      error-unmatch exclude exclude-standard exit-code extended-regexp files-with-matches files-without-match
      find-copies find-renames first-parent fixed-strings follow format full-index full-name function-context git-dir
      git-common-dir graph grep heading histogram ignore-all-space ignore-blank-lines ignore-case ignore-space-change
      ignored incremental invert-grep invert-match is-inside-work-tree left-right line-number line-porcelain long
      max-count max-depth merge-base merges minimal modified name-only name-status no-abbrev-commit no-color
      no-decorate no-ext-diff no-merges no-patch no-prefix no-renames no-textconv no-walk not null numstat oneline
      only-matching or others parents patch patch-with-stat patience perl-regexp pickaxe-all pickaxe-regex porcelain
      pretty quiet raw regexp-ignore-case relative remotes reverse root short shortstat show-cdup show-function
      show-prefix show-stash show-toplevel simplify-by-decoration since skip source stage staged stat summary
      symbolic-full-name tags text topo-order unified unmerged until untracked untracked-files verify word-diff
      word-regexp`)
  },
  sort: {
    short: /^-[bcCdfghikmMnrstuVz\d.,:|]+$/,
    long: names('check field-separator general-numeric-sort human-numeric-sort ignore-case ignore-leading-blanks key month-sort numeric-sort reverse stable unique version-sort zero-terminated')
  },
  tree: {
    short: /^-[aACdDfFghiIJLnNpPqQrsStuUvxX\d]+$/,
    long: names('charset dirsfirst du filelimit gitignore ignore-case matchdirs noreport prune si sort')
  },
  find: {
    short: /^-(a|amin|and|atime|cmin|ctime|d|depth|E|empty|false|group|H|iname|ipath|iregex|iwholename|links|ls|maxdepth|mindepth|mmin|mount|mtime|name|newer([aBcm][aBcmt])?|not|o|or|P|path|perm|print|print0|printf|prune|quit|readable|regex|regextype|size|true|type|user|wholename|xdev|\d+[a-zA-Z]?)$/,
    long: new Set()
  },
  sed: { short: /^-n$/, long: new Set() }
}
const NO_VALUE: Record<string, RegExp> = { rg: /^-[ailnvwFHIP]+$/, grep: /^-[acEFhHiIlLnoPqrsvwxz]+$/ }
const LISTERS = new Set(['ls', 'du'])
const FOLLOWS_LINKS = /^(-([^-].*)?L|--de)/
const GLOB_FIRST = /^[*?[]/

export interface Word {
  text: string
  glob: string
}

export function harmlessFlags(program: string, args: readonly Word[]): boolean {
  const allowed = ALLOWED[program]
  if (!allowed) return !LISTERS.has(program) || !args.some((w) => FOLLOWS_LINKS.test(w.text))
  return flagWords(program, args).every((w) => (allowed === GREP || !startsWithGlob(w)) && (!w.text.startsWith('-') || passes(allowed, w.text)))
}

function flagWords(program: string, args: readonly Word[]): readonly Word[] {
  if (program === 'find') return args
  const noValue = NO_VALUE[program === 'git' && args[0]?.text === 'grep' ? 'rg' : program]
  const endsFlags = (before: string): boolean => !before.startsWith('-') || !!noValue?.test(before)
  const end = args.findIndex((w, i) => w.text === '--' && endsFlags(args[i - 1]?.text ?? ''))
  return end < 0 ? args : args.slice(0, end)
}

const startsWithGlob = (w: Word): boolean => GLOB_FIRST.test(w.glob) && GLOB_FIRST.test(w.text)

function passes(allowed: Flags, flag: string): boolean {
  if (flag === '--') return true
  return flag.startsWith('--') ? allowed.long.has(flag.slice(2).split('=')[0]!) : allowed.short.test(flag)
}
