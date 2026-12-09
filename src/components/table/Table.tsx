import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
  type RefObject,
} from 'react'
import { useTranslate } from '../../i18n'
import { spinner } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'
import * as C from './classes'
import { TableCheckbox } from './TableCheckbox'
import { TableHeadCell } from './TableHeadCell'
import type { TableColumn, TablePart, TableSort } from './types'
import { DEFAULT_ROW_HEIGHT, useVirtualRows } from './use-virtual-rows'
import { useTableSelection } from './use-table-selection'

export interface TableProps<T> extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** 列の定義 */
  columns: readonly TableColumn<T>[]
  /** 行のデータ（並べ替え・絞り込みは利用者が行い、結果の配列を渡す） */
  rows: readonly T[]
  /** 行を見分けるキー（選択の keys になる）。プロパティ名か関数。既定は `id`（無ければ行の番号） */
  rowKey?: string | ((row: T, index: number) => string)
  /** 表の名前（`<caption>`。見た目には出さない） */
  label?: string
  /** 縦にスクロールしても見出しを上に固定する（`--jimble-table-max-height` と組み合わせる） */
  stickyHeader?: boolean
  /** 1 行おきに背景を付ける */
  striped?: boolean
  /** 読み込み中。表を薄くして、aria-busy と「読み込み中」の読み上げを付ける */
  loading?: boolean
  /** 行が 0 件のときの表示（既定は「データがありません」） */
  empty?: ReactNode
  /** 行が 0 件のときの表示を出さない */
  noEmpty?: boolean
  /** 行頭にチェックボックスを出して、行を選べるようにする */
  selectable?: boolean
  /** 選ばれている行のキー（制御） */
  selectedKeys?: string[]
  /** 最初に選ぶ行のキー（非制御） */
  defaultSelectedKeys?: string[]
  /** 利用者の操作で選択が変わった（キーと、選ばれている行のデータ） */
  onSelectionChange?: (keys: string[], rows: T[]) => void
  /** チェックボックスの名前に使う行の名前。省略すると行見出しの列（無ければ最初の列）の値 */
  rowLabel?: (row: T, index: number) => string
  /** 並べ替えの状態（制御。null で並べ替えなし） */
  sort?: TableSort | null
  /** 最初の並べ替えの状態（非制御） */
  defaultSort?: TableSort | null
  /** 並べ替え可能な見出しが押された（次の状態）。行の並べ替えは利用者が行う */
  onSortChange?: (sort: TableSort) => void
  /** 見えている行とその前後だけを描く（数千行以上のとき）。表の高さは `--jimble-table-max-height`（既定 24rem） */
  virtual?: boolean
  /** virtual のときの 1 行の高さ(px)。すべての行で同じ（既定 40） */
  rowHeight?: number
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<TablePart, string>>
}

/** はみ出して隠れる部分があるか（あるときだけスクロール領域をキーボードで操作できるようにする） */
function useScrollable(scrollerRef: RefObject<HTMLElement | null>, deps: unknown[]): boolean {
  const [scrollable, setScrollable] = useState(false)
  const check = useCallback(() => {
    const s = scrollerRef.current
    if (!s) return
    setScrollable(s.scrollWidth > s.clientWidth || s.scrollHeight > s.clientHeight)
  }, [scrollerRef])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(check, [check, ...deps])
  useEffect(() => {
    const s = scrollerRef.current
    if (!s) return
    const observer = new ResizeObserver(check)
    observer.observe(s)
    if (s.firstElementChild) observer.observe(s.firstElementChild)
    return () => observer.disconnect()
  }, [check, scrollerRef])
  return scrollable
}

function cellText(value: unknown): string {
  return value === undefined || value === null ? '' : String(value)
}

/**
 * データテーブル。`columns`（列の定義）と `rows`（行のデータ）から、ネイティブの `<table>` を描く。
 *
 * - 並べ替え: 列の `sortable` で見出しがボタンになり、`aria-sort` で状態を伝える。並べ替え自体は
 *   `onSortChange` を受けて、利用者が `rows` を並べ替える（元と同じ）。
 * - 選択: `selectable` で行頭にチェックボックス（見出しに「すべての行を選択」。一部なら中間の状態。
 *   Shift を押しながらで範囲を選ぶ）。`table` の行には `aria-selected` を使わず、チェックボックスで伝える。
 * - 仮想スクロール: `virtual` で、見えている行とその前後 5 行だけを描く。`aria-rowcount` / `aria-rowindex` で総数と位置を伝える。
 *
 * 状態は root の data 属性で選べる: `data-loading` / `data-empty` / `data-virtual`。
 *
 * @cssprop [--jimble-table-max-height=none] - 表の最大の高さ（virtual のときは表の高さ。既定 24rem）
 * @cssprop [--jimble-table-cell-padding-x=3] - セルの左右の余白（spacing の倍数）
 * @cssprop [--jimble-table-cell-padding-y=2] - セルの上下の余白（spacing の倍数）
 * @cssprop [--jimble-table-row-hover-bg] - マウスを重ねた行の背景
 * @cssprop [--jimble-table-header-bg] - 見出しの背景
 * @cssprop [--jimble-table-header-text] - 見出しの文字色
 */
export function Table<T>({
  columns,
  rows,
  rowKey = 'id',
  label,
  stickyHeader = false,
  striped = false,
  loading = false,
  empty,
  noEmpty = false,
  selectable = false,
  selectedKeys,
  defaultSelectedKeys = [],
  onSelectionChange,
  rowLabel,
  sort,
  defaultSort = null,
  onSortChange,
  virtual = false,
  rowHeight = DEFAULT_ROW_HEIGHT,
  classNames,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...rest
}: TableProps<T>) {
  const t = useTranslate()
  const captionId = useId()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLTableSectionElement>(null)

  const keyOf = useCallback(
    (row: T, index: number): string => {
      if (typeof rowKey === 'function') return rowKey(row, index)
      const value = (row as Record<string, unknown> | null)?.[rowKey]
      return value === undefined || value === null ? String(index) : String(value)
    },
    [rowKey],
  )

  const selection = useTableSelection({ rows, keyOf, selectedKeys, defaultSelectedKeys, onSelectionChange })

  const [innerSort, setInnerSort] = useState<TableSort | null>(defaultSort)
  const currentSort = sort !== undefined ? sort : innerSort
  const handleSort = (key: string, direction: TableSort['direction']) => {
    const next = { key, direction }
    if (sort === undefined) setInnerSort(next)
    onSortChange?.(next)
  }

  const { range, rowHeight: h, onScroll } = useVirtualRows({
    enabled: virtual,
    total: rows.length,
    rowHeight,
    scrollerRef,
    headerRef,
  })
  const scrollable = useScrollable(scrollerRef, [rows.length, columns.length, loading, virtual])

  const showEmpty = rows.length === 0 && !loading && !noEmpty
  const sticky = stickyHeader || virtual
  const colCount = columns.length + (selectable ? 1 : 0)
  const nameColumn = columns.find((c) => c.header) ?? columns[0]
  const labelOf = (row: T, index: number) =>
    rowLabel ? rowLabel(row, index) : nameColumn ? cellText((row as Record<string, unknown>)[nameColumn.key]) : ''

  const renderRow = (row: T, index: number) => {
    const key = keyOf(row, index)
    const selected = selectable && selection.isSelected(key)
    return (
      <tr
        key={key}
        data-part="row"
        data-selected={selected || undefined}
        aria-rowindex={virtual ? index + 2 : undefined}
        style={virtual ? { height: h } : undefined}
        className={cx(
          selected ? C.ROW_SELECTED : C.ROW_HOVER,
          !selected && striped && index % 2 === 1 && C.ROW_STRIPE,
          classNames?.row,
        )}
      >
        {selectable ? (
          <td data-part="select" className={cx(C.SELECT_CELL, classNames?.select)}>
            <TableCheckbox
              label={t('table.selectRow', { name: labelOf(row, index) })}
              checked={selected}
              onToggle={(checked, shift) => selection.toggleRow(key, checked, shift)}
            />
          </td>
        ) : null}
        {columns.map((col) => {
          const Cell = col.header ? 'th' : 'td'
          return (
            <Cell
              key={col.key}
              scope={col.header ? 'row' : undefined}
              data-part="cell"
              className={cx(
                C.CELL,
                C.ALIGN[col.align ?? 'start'],
                col.header && C.ROW_HEADER,
                virtual && C.CELL_NOWRAP,
                classNames?.cell,
              )}
            >
              {col.render ? col.render(row, index) : cellText((row as Record<string, unknown>)[col.key])}
            </Cell>
          )
        })}
      </tr>
    )
  }

  const spacer = (height: number, part: string) =>
    height > 0 ? (
      <tr aria-hidden="true" data-part={part} style={{ height }}>
        <td colSpan={colCount} className="jb:p-0" />
      </tr>
    ) : null

  return (
    <div
      {...rest}
      data-jimble="table"
      data-part="base"
      data-loading={loading || undefined}
      data-empty={showEmpty || undefined}
      data-virtual={virtual || undefined}
      className={cx(C.ROOT, classNames?.base, className)}
    >
      <div
        ref={scrollerRef}
        data-part="scroller"
        // はみ出すときだけフォーカスできる領域にし、表の名前で読ませる
        tabIndex={scrollable ? 0 : undefined}
        role={scrollable ? 'region' : undefined}
        aria-labelledby={scrollable && label ? captionId : undefined}
        onScroll={onScroll}
        className={cx(C.SCROLLER, virtual ? C.SCROLLER_VIRTUAL : C.SCROLLER_MAX, classNames?.scroller)}
      >
        <table
          data-part="table"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-busy={loading || undefined}
          aria-rowcount={virtual ? rows.length + 1 : undefined}
          className={cx(C.TABLE, virtual && C.TABLE_FIXED, loading && C.TABLE_LOADING, classNames?.table)}
        >
          {label ? (
            <caption id={captionId} className="jb:sr-only">
              {label}
            </caption>
          ) : null}
          <colgroup>
            {selectable ? <col className={C.SELECT_COL} /> : null}
            {columns.map((col) => (
              <col key={col.key} style={col.width ? { width: col.width } : undefined} />
            ))}
          </colgroup>
          <thead ref={headerRef} data-part="header" className={classNames?.header}>
            <tr aria-rowindex={virtual ? 1 : undefined}>
              {selectable ? (
                <th
                  scope="col"
                  data-part="select"
                  className={cx(C.SELECT_CELL, C.HEAD_CELL, sticky && C.STICKY, classNames?.select)}
                >
                  <TableCheckbox
                    label={t('table.selectAll')}
                    checked={selection.allState === 'all'}
                    indeterminate={selection.allState === 'some'}
                    onToggle={(checked) => selection.toggleAll(checked)}
                  />
                </th>
              ) : null}
              {columns.map((col) => (
                <TableHeadCell
                  key={col.key}
                  label={col.label}
                  align={col.align ?? 'start'}
                  sortable={!!col.sortable}
                  sort={currentSort?.key === col.key ? currentSort.direction : undefined}
                  sticky={sticky}
                  className={classNames?.headerCell}
                  buttonClassName={classNames?.sortButton}
                  onSort={(direction) => handleSort(col.key, direction)}
                />
              ))}
            </tr>
          </thead>
          <tbody data-part="body" className={classNames?.body}>
            {virtual && spacer(range.start * h, 'spacer-start')}
            {rows.slice(range.start, range.end).map((row, i) => renderRow(row, range.start + i))}
            {virtual && spacer((rows.length - range.end) * h, 'spacer-end')}
            {showEmpty ? (
              <tr>
                <td colSpan={colCount} data-part="empty" className={cx(C.EMPTY, classNames?.empty)}>
                  {empty ?? t('table.empty')}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
        {loading ? (
          <div data-part="loading" className={cx(C.LOADING, classNames?.loading)}>
            <span className="jb:motion-safe:animate-spin">{renderIcon(spinner, 'jb:size-6')}</span>
            <span className="jb:sr-only">{t('common.loading')}</span>
          </div>
        ) : null}
      </div>
    </div>
  )
}
