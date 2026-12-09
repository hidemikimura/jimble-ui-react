import { createContext, useContext, useId, type ComponentPropsWithRef, type MouseEvent, type ReactNode } from 'react'
import { check, chevronRight, minus, spinner } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { warn } from '../../internal/env'
import { renderIcon } from '../../internal/render-icon'
import {
  BOX,
  BOX_ICON,
  BOX_OFF,
  BOX_ON,
  CHEVRON,
  CHEVRON_OPEN,
  END,
  GROUP,
  ICON,
  ITEM,
  LABEL,
  ROW,
  ROW_DISABLED,
  ROW_HOVER,
  ROW_IDLE,
  ROW_SELECTED,
  SPINNER,
  TOGGLE,
  TOGGLE_EMPTY,
  TOGGLE_LOADING,
} from './tree-classes'
import { isExpandable, itemValueOf, type TreeCheckState, type TreeIndex, type TreeSelection } from './tree-model'

export type TreeItemPart = 'item' | 'row' | 'toggle' | 'checkbox' | 'icon' | 'label' | 'end' | 'group'

/** Tree が TreeItem に渡す情報（公開 API ではない） */
export interface TreeContextValue {
  index: TreeIndex
  selection: TreeSelection
  guides: boolean
  disabled: boolean
  tabStop: string | undefined
  isExpanded(value: string): boolean
  isSelected(value: string): boolean
  checkState(value: string): TreeCheckState
  onRowClick(value: string): void
  onToggleClick(value: string): void
  classNames: Partial<Record<TreeItemPart, string>> | undefined
}

export const TreeContext = createContext<TreeContextValue | null>(null)

interface TreeItemOwnProps {
  /** 名前（表示する文字。読み上げの名前・先頭文字検索にも使う） */
  label: string
  /** 値（選択・送信に使う）。無ければ label */
  value?: string
  /** 選べない（開閉と移動はできる） */
  disabled?: boolean
  /** 子をまだ読み込んでいない（開く印を出す）。開くと Tree の onExpand が呼ばれ、子が足されるまで読み込み中になる */
  lazy?: boolean
  /** 最初に開いている（Tree が非制御で defaultExpanded を渡さないとき） */
  defaultExpanded?: boolean
  /** 名前の前のアイコン（元の icon スロット） */
  icon?: ReactNode
  /** 行の右の補足（件数のバッジなど。元の end スロット） */
  end?: ReactNode
  /** 子の項目（TreeItem）。直接の子（Fragment・配列は可）だけを項目として扱う */
  children?: ReactNode
  /** 内部の要素に足すクラス（元の ::part() の代わり）。`className` は項目（li）に付く */
  classNames?: Partial<Record<TreeItemPart, string>>
}

export type TreeItemProps = TreeItemOwnProps &
  Omit<ComponentPropsWithRef<'li'>, keyof TreeItemOwnProps | 'role' | 'value'>

/**
 * 木の項目（元の jimble-tree-item）。`Tree` の中に置き、子の項目はそのまま中に入れ子で書く。
 * 開閉・選択・キー操作は、親の `Tree` が管理する。状態は data 属性で CSS から選べる:
 * `data-expanded` / `data-selected`（single）/ `data-checked` / `data-mixed`（multiple）/ `data-disabled`。
 */
export function TreeItem(props: TreeItemProps) {
  const {
    label,
    value: _value,
    disabled: _disabled,
    lazy: _lazy,
    defaultExpanded: _defaultExpanded,
    icon,
    end,
    children,
    className,
    classNames: own,
    ...rest
  } = props
  const ctx = useContext(TreeContext)
  const labelId = useId()
  if (!ctx) {
    warn('TreeItem', 'TreeItem は Tree の中で使ってください。')
    return null
  }
  const value = itemValueOf(props)
  const node = ctx.index.nodes.get(value)
  if (!node) {
    warn('TreeItem', `「${value}」は Tree の直接の子（または TreeItem の子）として書いてください。`)
    return null
  }
  const part = (name: TreeItemPart) => cx(ctx.classNames?.[name], own?.[name])
  const expandable = isExpandable(node)
  const expanded = expandable && ctx.isExpanded(value)
  const loading = expanded && node.lazy && node.kids.length === 0
  const isDisabled = node.disabled || ctx.disabled
  const selected = ctx.selection === 'single' && ctx.isSelected(value)
  const checkState: TreeCheckState = ctx.selection === 'multiple' ? ctx.checkState(value) : 'false'
  const multiple = ctx.selection === 'multiple'

  const handleRowClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented) return
    ctx.onRowClick(value)
  }
  const handleToggleClick = (event: MouseEvent<HTMLSpanElement>) => {
    event.stopPropagation()
    ctx.onToggleClick(value)
  }

  const toggle = loading ? (
    <span data-part="toggle" aria-hidden="true" className={cx(TOGGLE_LOADING, part('toggle'))}>
      {renderIcon(spinner, SPINNER)}
    </span>
  ) : !expandable ? (
    <span data-part="toggle" aria-hidden="true" className={cx(TOGGLE_EMPTY, part('toggle'))} />
  ) : (
    <span data-part="toggle" aria-hidden="true" data-tree-toggle="" className={cx(TOGGLE, part('toggle'))} onClick={handleToggleClick}>
      {renderIcon(chevronRight, expanded ? CHEVRON_OPEN : CHEVRON)}
    </span>
  )

  return (
    <li
      {...rest}
      role="treeitem"
      data-part="item"
      data-value={value}
      data-expanded={expanded || undefined}
      data-selected={selected || undefined}
      data-checked={(multiple && checkState === 'true') || undefined}
      data-mixed={(multiple && checkState === 'mixed') || undefined}
      data-disabled={isDisabled || undefined}
      aria-labelledby={labelId}
      aria-level={node.level}
      aria-posinset={node.posinset}
      aria-setsize={node.setsize}
      aria-expanded={expandable ? expanded : undefined}
      aria-selected={ctx.selection === 'single' ? selected : undefined}
      aria-checked={multiple ? checkState : undefined}
      aria-disabled={isDisabled || undefined}
      aria-busy={loading || undefined}
      tabIndex={!ctx.disabled && ctx.tabStop === value ? 0 : -1}
      className={cx(ITEM, part('item'), className)}
    >
      <div
        data-part="row"
        className={cx(ROW, selected ? ROW_SELECTED : ROW_IDLE, !selected && !isDisabled && ROW_HOVER, isDisabled && ROW_DISABLED, part('row'))}
        onClick={handleRowClick}
      >
        {toggle}
        {multiple ? (
          <span data-part="checkbox" aria-hidden="true" className={cx(BOX, checkState === 'false' ? BOX_OFF : BOX_ON, part('checkbox'))}>
            {checkState === 'true' ? renderIcon(check, BOX_ICON) : checkState === 'mixed' ? renderIcon(minus, BOX_ICON) : null}
          </span>
        ) : null}
        {icon ? (
          <span data-part="icon" className={cx(ICON, part('icon'))}>
            {icon}
          </span>
        ) : null}
        <span data-part="label" id={labelId} className={cx(LABEL, part('label'))}>
          {label}
        </span>
        {end ? (
          <span data-part="end" className={cx(END, part('end'))}>
            {end}
          </span>
        ) : null}
      </div>
      {node.kids.length ? (
        <ul role="group" data-part="group" data-guides={ctx.guides || undefined} hidden={!expanded} className={cx(GROUP, part('group'))}>
          {children}
        </ul>
      ) : null}
    </li>
  )
}
