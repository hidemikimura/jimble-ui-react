import { Children, useEffect, type ComponentPropsWithRef, type ReactNode } from 'react'
import { useTranslate } from '../../i18n'
import { cx } from '../../internal/cx'
import { warn } from '../../internal/env'
import { useKanbanContext } from './context'
import { DROP_INDICATOR, MOVE_TARGET } from './styles'

export type KanbanColumnPart = 'base' | 'header' | 'heading' | 'count' | 'list' | 'empty' | 'target' | 'drop-indicator'

export interface KanbanColumnProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** 列を識別する値（ボードの中で一意）。`onCardMove` の `from` / `to` になる */
  value: string
  /** 列の見出し。名前（「見出し（n 件）」）にも使う */
  heading?: string
  /** 見出しの右に置く操作（カードの追加ボタンなど） */
  actions?: ReactNode
  /** カードがないときの表示（既定は「カードがありません」） */
  empty?: ReactNode
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<KanbanColumnPart, string>>
  /** `KanbanCard` */
  children?: ReactNode
}

const BASE =
  'jimble jb:flex jb:w-(--jimble-kanban-column-width,18rem) jb:shrink-0 jb:flex-col jb:rounded-lg jb:bg-surface-sunken ' +
  'jb:outline jb:outline-1 jb:outline-transparent'

/**
 * カンバンの列。`Kanban` の子。ロールは group で、名前は「見出し（件数）」。
 *
 * ドラッグ中、カードがこの列の上にあると `data-over` が付く。
 */
export function KanbanColumn(props: KanbanColumnProps) {
  const { value, heading, actions, empty, classNames, className, children, ...rest } = props
  const t = useTranslate()
  const kanban = useKanbanContext()
  const outside = !kanban
  useEffect(() => {
    if (outside) warn('KanbanColumn', 'Kanban の中に置いてください。')
  }, [outside])
  const cards = kanban?.layout.columns.find((c) => c.value === value)?.cards
  const count = cards ? cards.length : Children.toArray(children).length
  const moving = kanban?.moving
  const targeting = moving !== undefined && cards?.at(-1) !== moving
  const over = kanban?.drop?.column === value
  const dropEnd = over && kanban?.drop?.before === undefined
  const title = heading ?? value

  return (
    <div
      role="group"
      aria-label={t('kanban.columnLabel', { heading: title, count })}
      {...rest}
      data-jimble="kanban-column"
      data-part="base"
      data-value={value}
      data-heading={heading}
      data-over={over || undefined}
      className={cx(
        BASE,
        over ? 'jb:ring-2 jb:ring-inset jb:ring-focus' : 'jb:ring-1 jb:ring-inset jb:ring-line-card',
        classNames?.base,
        className,
      )}
    >
      <div data-part="header" className={cx('jb:flex jb:items-center jb:gap-2 jb:px-3 jb:py-2.5', classNames?.header)}>
        <span
          data-part="heading"
          className={cx('jb:min-w-0 jb:flex-1 jb:truncate jb:text-sm jb:font-semibold jb:text-fg', classNames?.heading)}
        >
          {heading}
        </span>
        <span
          data-part="count"
          aria-hidden="true"
          className={cx('jb:text-sm jb:tabular-nums jb:text-fg', classNames?.count)}
        >
          {count}
        </span>
        {actions}
      </div>
      <div className="jb:flex jb:min-h-12 jb:flex-1 jb:flex-col jb:gap-2 jb:px-2 jb:pb-2">
        <div role="list" data-part="list" className={cx('jb:flex jb:flex-col jb:gap-2', classNames?.list)}>
          {children}
        </div>
        {count === 0 ? (
          <div
            data-part="empty"
            className={cx('jb:px-1 jb:py-2 jb:text-center jb:text-sm jb:text-fg', classNames?.empty)}
          >
            {empty ?? t('kanban.empty')}
          </div>
        ) : null}
        {targeting ? (
          <button
            type="button"
            data-part="target"
            className={cx(MOVE_TARGET, classNames?.target)}
            onClick={() => kanban?.moveTo(value, undefined)}
          >
            {t('kanban.moveHere')}
          </button>
        ) : null}
        {dropEnd ? (
          <div
            data-part="drop-indicator"
            aria-hidden="true"
            className={cx(DROP_INDICATOR, classNames?.['drop-indicator'])}
          />
        ) : null}
      </div>
    </div>
  )
}
