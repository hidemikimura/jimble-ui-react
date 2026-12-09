// デュアルリストボックスの片側（見出し・絞り込み欄・リストボックス）。描画だけを受け持つ。公開 API ではない。
import type { ChangeEvent, CSSProperties, DragEvent, KeyboardEvent, MouseEvent } from 'react'
import { magnifyingGlass, minusCircle, plusCircle } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'
import { AFFIX, TEXT_INNER, textWrapClasses, type TextControlSize } from '../input/text-control'
import {
  EMPTY,
  GROUP_LABEL,
  GROUP_TAG,
  LIST,
  LIST_WRAP,
  MOVE,
  MOVE_ICON,
  PANEL,
  PANEL_TITLE,
  ROW,
  ROW_DISABLED,
  ROW_DRAGGABLE,
  ROW_DROP,
  ROW_IDLE,
  ROW_LABEL,
  ROW_PICKED,
  SEARCH_DISABLED,
  SEARCH_ICON,
} from './dual-listbox-classes'
import { blocksOf, type DualListboxItem, type Side } from './dual-listbox-model'

export type DualListboxPart =
  | 'base'
  | 'panel'
  | 'panel-title'
  | 'search'
  | 'listbox'
  | 'option'
  | 'move'
  | 'empty'
  | 'group'
  | 'group-label'
  | 'group-tag'
  | 'controls'
  | 'add'
  | 'remove'
  | 'add-all'
  | 'remove-all'
  | 'move-up'
  | 'move-down'

export interface PanelProps {
  side: Side
  idPrefix: string
  label: string
  rows: readonly DualListboxItem[]
  picked: ReadonlySet<string>
  activeValue: string | undefined
  query: string
  /** 絞り込み前の件数（0 なら「項目がありません」、あれば「一致する項目がありません」） */
  total: number
  disabled: boolean
  grouped: boolean
  draggable: boolean
  showGroupTag: boolean
  drop: { value: string; after: boolean } | null
  hintId: string | undefined
  size: TextControlSize
  searchPlaceholder: string
  searchLabel: string
  emptyText: string
  noMatchText: string
  classNames: Partial<Record<DualListboxPart, string>> | undefined
  onSearch(side: Side, event: ChangeEvent<HTMLInputElement>): void
  onSearchKeyDown(side: Side, event: KeyboardEvent<HTMLInputElement>): void
  onListKeyDown(side: Side, event: KeyboardEvent<HTMLDivElement>): void
  onRowClick(side: Side, item: DualListboxItem, event: MouseEvent<HTMLDivElement>): void
  onRowDoubleClick(side: Side, item: DualListboxItem): void
  onMoveOne(side: Side, value: string): void
  onDragStart(event: DragEvent<HTMLDivElement>, value: string): void
  onDragOver(event: DragEvent<HTMLDivElement>, value: string): void
  onDrop(event: DragEvent<HTMLDivElement>, value: string): void
  onDragEnd(): void
}

/** 左右それぞれの領域 */
export function DualListboxPanel(props: PanelProps) {
  const { side, idPrefix, label, rows, query, total, disabled, size, classNames: cn } = props
  const titleId = `${idPrefix}-${side}-title`

  const renderRow = (r: DualListboxItem) => {
    const isPicked = props.picked.has(r.value)
    const canDrag = props.draggable && !r.disabled
    const drop = props.drop?.value === r.value ? (props.drop.after ? 'after' : 'before') : undefined
    const isSelectedSide = side === 'selected'
    return (
      <div
        key={r.value}
        role="option"
        data-part="option"
        data-value={r.value}
        data-drop={drop}
        aria-selected={isPicked}
        aria-disabled={r.disabled || undefined}
        tabIndex={r.value === props.activeValue ? 0 : -1}
        draggable={canDrag || undefined}
        className={cx(
          ROW,
          isPicked ? ROW_PICKED : ROW_IDLE,
          r.disabled && ROW_DISABLED,
          canDrag && ROW_DRAGGABLE,
          isSelectedSide && ROW_DROP,
          cn?.option,
        )}
        onClick={(e) => props.onRowClick(side, r, e)}
        onDoubleClick={() => props.onRowDoubleClick(side, r)}
        onDragStart={(e) => props.onDragStart(e, r.value)}
        onDragOver={isSelectedSide ? (e) => props.onDragOver(e, r.value) : undefined}
        onDrop={isSelectedSide ? (e) => props.onDrop(e, r.value) : undefined}
        onDragEnd={props.onDragEnd}
      >
        <span className={ROW_LABEL}>{r.label}</span>
        {props.showGroupTag && r.group ? (
          <span data-part="group-tag" className={cx(GROUP_TAG, cn?.['group-tag'])}>
            {r.group}
          </span>
        ) : null}
        {disabled || r.disabled ? null : (
          <span
            data-part="move"
            aria-hidden="true"
            className={cx(MOVE, cn?.move)}
            onClick={(e) => {
              e.stopPropagation()
              props.onMoveOne(side, r.value)
            }}
          >
            {renderIcon(side === 'available' ? plusCircle : minusCircle, MOVE_ICON)}
          </span>
        )}
      </div>
    )
  }

  const renderBlocks = () => {
    if (!props.grouped) return rows.map(renderRow)
    return blocksOf(rows).map((b, index) => {
      if (!b.group) return b.rows.map(renderRow)
      const groupId = `${idPrefix}-${side}-g${index}`
      return (
        <div key={`g:${b.group}:${index}`} data-part="group" role="group" aria-labelledby={groupId} className={cn?.group}>
          <div data-part="group-label" id={groupId} role="presentation" className={cx(GROUP_LABEL, cn?.['group-label'])}>
            {b.group}
          </div>
          {b.rows.map(renderRow)}
        </div>
      )
    })
  }

  return (
    <div data-part="panel" data-side={side} className={cx(PANEL, cn?.panel)}>
      <div data-part="panel-title" id={titleId} className={cx(PANEL_TITLE, cn?.['panel-title'])}>
        {label}
      </div>
      <div
        data-part="search-wrap"
        className={textWrapClasses(size, false, 'jb:items-center', disabled ? SEARCH_DISABLED : undefined)}
        style={{ '--jimble-input-width': '100%' } as CSSProperties}
      >
        <input
          data-part="search"
          className={cx(TEXT_INNER, cn?.search)}
          type="text"
          autoComplete="off"
          value={query}
          placeholder={props.searchPlaceholder}
          aria-label={props.searchLabel}
          disabled={disabled}
          onChange={(e) => props.onSearch(side, e)}
          onKeyDown={(e) => props.onSearchKeyDown(side, e)}
        />
        <span className={AFFIX}>{renderIcon(magnifyingGlass, SEARCH_ICON)}</span>
      </div>
      <div className={LIST_WRAP}>
        {rows.length ? (
          <div
            data-part="listbox"
            role="listbox"
            aria-multiselectable="true"
            aria-labelledby={titleId}
            aria-describedby={props.hintId}
            className={cx(LIST, cn?.listbox)}
            onKeyDown={(e) => props.onListKeyDown(side, e)}
          >
            {renderBlocks()}
          </div>
        ) : (
          <div data-part="empty" className={cx(LIST, EMPTY, cn?.empty)}>
            {query.trim() && total > 0 ? props.noMatchText : props.emptyText}
          </div>
        )}
      </div>
    </div>
  )
}
