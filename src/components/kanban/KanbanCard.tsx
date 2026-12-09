import type { ComponentPropsWithRef, ReactNode } from 'react'
import { useTranslate } from '../../i18n'
import { ellipsisVertical, lockClosed } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'
import { useKanbanContext } from './context'
import { DROP_INDICATOR, MOVE_TARGET } from './styles'

export type KanbanCardPart = 'base' | 'card' | 'content' | 'move' | 'lock' | 'target' | 'drop-indicator'

export interface KanbanCardProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** カードを識別する値（ボードの中で一意）。`onCardMove` の `value` になる */
  value: string
  /** 読み上げ・移動の通知に使うカードの名前。省略するとカードの文字 */
  label?: string
  /** 移動できないカード（ドラッグ・移動ボタン・キーボードのどれでも動かせない） */
  locked?: boolean
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<KanbanCardPart, string>>
  /** カードの内容（見出し・説明・バッジなど） */
  children?: ReactNode
}

const ROOT =
  'jimble jb:group/card jb:relative jb:flex jb:flex-col jb:gap-2 jb:outline-none jb:[-webkit-touch-callout:none]'
const DRAGGING = 'jb:z-10 jb:pointer-events-none jb:cursor-grabbing jb:select-none'
const CARD =
  'jb:flex jb:items-start jb:gap-2 jb:rounded-md jb:bg-surface-raised jb:p-3 jb:text-sm jb:text-fg ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:outline-offset-2 ' +
  'jb:group-focus-visible/card:outline-2 jb:group-focus-visible/card:outline-focus'
const MOVE_BUTTON =
  'jb:inline-flex jb:size-6 jb:shrink-0 jb:items-center jb:justify-center jb:rounded-md jb:text-fg-muted jb:cursor-pointer ' +
  'jb:hover:[background-color:var(--jimble-icon-button-hover-bg,var(--_t-color-surface-sunken))] ' +
  'jb:hover:[color:var(--jimble-icon-button-hover-fg,var(--_t-color-fg))] jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:focus-visible:outline-2 jb:focus-visible:outline-focus'

/**
 * カンバンのカード。`KanbanColumn` の子。ロールは listitem。
 * ドラッグのほか、右上の移動ボタン（ポインター 1 本）と、フォーカスして Space / Enter・Alt + 矢印キーで動かせる。
 *
 * 状態は root の `data-moving`（移動先を選んでいる）・`data-dragging`（ドラッグ中）・`data-locked` で選べる。
 */
export function KanbanCard(props: KanbanCardProps) {
  const { value, label, locked = false, classNames, className, children, ...rest } = props
  const t = useTranslate()
  const kanban = useKanbanContext()
  const readonly = kanban?.readonly ?? false
  const active = kanban?.active === value
  const moving = kanban?.moving === value
  const dragging = kanban?.drop?.card === value
  const dropBefore = kanban?.drop !== undefined && !dragging && kanban.drop.before === value
  // 動かすカード自身と、その直後（いまと同じ位置）には受け口を出さない
  const previous = (() => {
    const cards = kanban?.layout.columns.find((c) => c.cards.includes(value))?.cards ?? []
    return cards[cards.indexOf(value) - 1]
  })()
  const targeting = kanban?.moving !== undefined && !moving && previous !== kanban.moving

  const face = moving
    ? 'jb:ring-2 jb:ring-inset jb:ring-focus jb:shadow-overlay'
    : dragging
      ? 'jb:ring-1 jb:ring-inset jb:ring-line-card jb:shadow-overlay'
      : 'jb:ring-1 jb:ring-inset jb:ring-line-card jb:shadow-raised'

  const tail = locked ? (
    <span
      data-part="lock"
      className={cx('jb:inline-flex jb:size-6 jb:shrink-0 jb:items-center jb:justify-center jb:text-fg-muted', classNames?.lock)}
    >
      {renderIcon(lockClosed, 'jb:size-4')}
      <span className="jb:sr-only">{t('kanban.locked')}</span>
    </span>
  ) : readonly ? null : (
    <button
      type="button"
      data-part="move"
      className={cx(MOVE_BUTTON, classNames?.move)}
      aria-label={t('kanban.move')}
      aria-pressed={moving}
      tabIndex={active ? 0 : -1}
      onClick={() => kanban?.toggleMove(value)}
    >
      {renderIcon(ellipsisVertical, 'jb:size-4')}
    </button>
  )

  return (
    <div
      role="listitem"
      aria-label={label}
      {...rest}
      tabIndex={active ? 0 : -1}
      data-jimble="kanban-card"
      data-part="base"
      data-value={value}
      data-label={label}
      data-locked={locked || undefined}
      data-moving={moving || undefined}
      data-dragging={dragging || undefined}
      className={cx(ROOT, !locked && 'jb:cursor-grab', dragging && DRAGGING, classNames?.base, className)}
    >
      {dropBefore ? (
        <div
          data-part="drop-indicator"
          aria-hidden="true"
          className={cx('jb:absolute jb:inset-x-0 jb:-top-1.5', DROP_INDICATOR, classNames?.['drop-indicator'])}
        />
      ) : null}
      {targeting ? (
        <button
          type="button"
          data-part="target"
          className={cx(MOVE_TARGET, classNames?.target)}
          onClick={() => {
            const column = kanban.layout.columns.find((c) => c.cards.includes(value))
            if (column) kanban.moveTo(column.value, value)
          }}
        >
          {t('kanban.moveHere')}
        </button>
      ) : null}
      <div data-part="card" className={cx(CARD, face, classNames?.card)}>
        <div data-part="content" className={cx('jb:min-w-0 jb:flex-1 jb:wrap-anywhere', classNames?.content)}>
          {children}
        </div>
        {tail}
      </div>
    </div>
  )
}
