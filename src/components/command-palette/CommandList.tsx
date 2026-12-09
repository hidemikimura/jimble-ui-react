// コマンドパレットの候補の一覧（公開しない）。絞り込み・並べ替え・グループ分けと、その描画。
import type { ReactNode } from 'react'
import { cx } from '../../internal/cx'
import { fold, matches } from '../../internal/text-match'
import type { CommandItem } from './Command'

export type CommandPalettePart =
  | 'base'
  | 'panel'
  | 'search'
  | 'input'
  | 'list'
  | 'listbox'
  | 'group-label'
  | 'option'
  | 'shortcut'
  | 'empty'
  | 'footer'

/** 表示する 1 行 */
export interface Row {
  item: CommandItem
  /** 絞り込んだ結果の中の位置（id に使う） */
  index: number
}

export const KBD =
  'jb:inline-flex jb:min-w-5 jb:items-center jb:justify-center jb:rounded-sm jb:bg-surface-sunken jb:px-1 jb:font-mono ' +
  'jb:text-xs jb:text-fg-secondary jb:ring-1 jb:ring-inset jb:ring-line'
const OPTION =
  'jb:flex jb:min-h-9 jb:items-center jb:gap-2.5 jb:rounded-md jb:px-2.5 jb:py-1.5 jb:text-sm jb:cursor-default jb:select-none'
const EMPTY = 'jb:m-0 jb:px-3 jb:py-6 jb:text-center jb:text-sm'

/** 絞り込んで、名前の先頭に一致するものを先に並べる（それ以外の順は保つ） */
export function filterCommands(items: CommandItem[], query: string): CommandItem[] {
  const hits = items.filter((i) => matches(query, i.label, i.keywords))
  const q = fold(query)
  if (!q) return hits
  const head = (i: CommandItem) => fold(i.label).startsWith(q)
  return [...hits.filter(head), ...hits.filter((i) => !head(i))]
}

/** グループごとに並べた行（グループは最初に出た順。グループなしは先頭） */
export function groupRows(results: CommandItem[]): [string, Row[]][] {
  const groups = new Map<string, Row[]>()
  results.forEach((item, index) => {
    const g = item.group ?? ''
    groups.set(g, [...(groups.get(g) ?? []), { item, index }])
  })
  const entries = [...groups.entries()]
  return [...entries.filter(([g]) => !g), ...entries.filter(([g]) => g)]
}

export const firstEnabled = (rows: Row[]): number => Math.max(0, rows.findIndex((r) => !r.item.disabled))

interface CommandListProps {
  groups: [string, Row[]][]
  activeIndex: number | undefined
  listId: string
  optionId: (row: Row) => string
  groupId: (i: number) => string
  name: string
  classNames?: Partial<Record<CommandPalettePart, string>>
  onHover(row: Row): void
  onRun(item: CommandItem): void
}

/** 候補の listbox */
export function CommandList(props: CommandListProps) {
  const { groups, activeIndex, listId, optionId, groupId, name, classNames, onHover, onRun } = props
  const renderOption = (row: Row) => {
    const { item } = row
    const active = row.index === activeIndex
    return (
      <div
        key={`${row.index}-${item.value}`}
        data-part="option"
        role="option"
        id={optionId(row)}
        aria-selected={active}
        aria-disabled={item.disabled || undefined}
        data-active={active || undefined}
        className={cx(
          OPTION,
          active && 'jb:bg-(--_t-color-item-hover)',
          item.disabled && 'jb:opacity-(--jimble-opacity-disabled,0.5)',
          classNames?.option,
        )}
        onPointerMove={() => {
          if (!item.disabled && !active) onHover(row)
        }}
        onClick={() => onRun(item)}
      >
        {item.icon ? <span className="jb:inline-flex jb:shrink-0 jb:text-fg-muted">{item.icon}</span> : null}
        <span className="jb:min-w-0 jb:flex-1 jb:truncate">{item.label}</span>
        {item.shortcut ? (
          <kbd data-part="shortcut" className={cx(KBD, classNames?.shortcut)}>
            {item.shortcut}
          </kbd>
        ) : null}
      </div>
    )
  }
  return (
    <div data-part="listbox" role="listbox" id={listId} aria-label={name} className={classNames?.listbox}>
      {groups.map(([group, rows], gi) =>
        group ? (
          <div key={`g-${group}`} role="group" aria-labelledby={groupId(gi)}>
            <div
              data-part="group-label"
              id={groupId(gi)}
              className={cx(
                'jb:px-2.5 jb:pb-1 jb:pt-2 jb:text-xs jb:[font-weight:var(--_t-font-weight-medium)] jb:text-fg-muted',
                classNames?.['group-label'],
              )}
            >
              {group}
            </div>
            {rows.map(renderOption)}
          </div>
        ) : (
          rows.map(renderOption)
        ),
      )}
    </div>
  )
}

/** 候補が無い・読み込み中・失敗のときの表示 */
export function CommandEmpty({
  children,
  danger = false,
  className,
}: {
  children: ReactNode
  danger?: boolean
  className?: string
}) {
  return (
    <p data-part="empty" className={cx(EMPTY, danger ? 'jb:text-fg-danger' : 'jb:text-fg-muted', className)}>
      {children}
    </p>
  )
}
