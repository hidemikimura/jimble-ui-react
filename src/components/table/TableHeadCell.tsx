import type { ReactNode } from 'react'
import { arrowDown, arrowUp, chevronUpDown } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'
import { ALIGN, HEAD_CELL, SORT_BUTTON, SORT_BUTTON_END, STICKY } from './classes'
import type { SortDirection, TableAlign } from './types'

interface TableHeadCellProps {
  label: ReactNode
  align: TableAlign
  sortable: boolean
  /** この列の並び順（並べ替えていなければ undefined） */
  sort: SortDirection | undefined
  sticky: boolean
  className?: string
  buttonClassName?: string
  onSort: (direction: SortDirection) => void
}

/** 見出しセル（columnheader）。sortable なら並べ替えのボタンになり、aria-sort で状態を伝える */
export function TableHeadCell({
  label,
  align,
  sortable,
  sort,
  sticky,
  className,
  buttonClassName,
  onSort,
}: TableHeadCellProps) {
  const icon = sort === 'ascending' ? arrowUp : sort === 'descending' ? arrowDown : chevronUpDown
  return (
    <th
      scope="col"
      data-part="headerCell"
      aria-sort={sortable ? (sort ?? 'none') : undefined}
      className={cx(HEAD_CELL, ALIGN[align], sticky && STICKY, className)}
    >
      {sortable ? (
        <button
          type="button"
          data-part="sortButton"
          className={cx(SORT_BUTTON, align === 'end' && SORT_BUTTON_END, buttonClassName)}
          onClick={() => onSort(sort === 'ascending' ? 'descending' : 'ascending')}
        >
          {label}
          <span className={sort ? 'jb:text-fg' : 'jb:text-fg-muted'} aria-hidden="true">
            {renderIcon(icon, 'jb:size-4')}
          </span>
        </button>
      ) : (
        label
      )}
    </th>
  )
}
