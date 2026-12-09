import { useEffect, useRef, type ComponentPropsWithRef, type KeyboardEvent } from 'react'
import { useTranslate } from '../../i18n'
import { xMark } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { useMergedRef } from '../../internal/form-helpers'
import { renderIcon } from '../../internal/render-icon'
import { textOf } from './text-of'

export type TagSize = 'sm' | 'md'
export type TagPart = 'base' | 'label' | 'remove-button'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const SIZE: Record<TagSize, string> = {
  sm: 'jb:h-5 jb:gap-0.5 jb:ps-1.5 jb:text-xs',
  md: 'jb:h-6 jb:gap-1 jb:ps-2 jb:text-sm',
}
// ×が無いときは、右の余白を左と同じにする
const END: Record<TagSize, string> = { sm: 'jb:pe-1.5', md: 'jb:pe-2' }
const END_REMOVABLE: Record<TagSize, string> = { sm: 'jb:pe-0.5', md: 'jb:pe-0.5' }
// 元の host（inline-flex + vertical-align: middle + max-width: 100%）と base を 1 つの要素にまとめる
const BASE =
  'jimble jb:inline-flex jb:align-middle jb:max-w-full jb:items-center jb:whitespace-nowrap ' +
  'jb:bg-(--jimble-tag-bg,var(--_t-color-surface)) jb:[color:var(--jimble-tag-text,var(--_t-color-fg))] ' +
  'jb:ring-1 jb:ring-inset jb:[--_ring:var(--jimble-tag-border,var(--_t-color-line-control))] jb:ring-(--_ring) ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:[border-radius:var(--jimble-tag-radius,var(--_t-radius-sm))]'
const REMOVE: Record<TagSize, string> = { sm: 'jb:size-4', md: 'jb:size-5' }
const REMOVE_ICON: Record<TagSize, string> = { sm: 'jb:size-3', md: 'jb:size-3.5' }
const REMOVE_BASE =
  'jb:inline-flex jb:shrink-0 jb:items-center jb:justify-center jb:rounded-sm jb:cursor-pointer jb:text-current ' +
  'jb:hover:[background-color:color-mix(in_oklab,currentColor_12%,transparent)] jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:focus-visible:ring-2 jb:focus-visible:ring-inset jb:focus-visible:ring-focus'

const REMOVE_BUTTON = '[data-part="remove-button"]'

export interface TagProps extends ComponentPropsWithRef<'span'> {
  /** `onRemove` に渡す値（無ければラベルの文字） */
  value?: string
  /** ×のボタンを出す */
  removable?: boolean
  /** 大きさ。sm 20px・md 24px。既定は md */
  size?: TagSize
  /**
   * ×・Delete・Backspace で外すとき（元の jimble-remove）。引数は `value`（無ければラベルの文字）。
   * タグは自分では消えない。親が一覧から外すと消え、そのときフォーカスが隣のタグへ移る。
   * 外させたくない（サーバーが断ったなど）ときは、一覧に残せばよい。
   */
  onRemove?: (value: string) => void
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<TagPart, string>>
}

/** 外したあとにフォーカスを移す先（次・前のタグの×、無ければ群） */
function nextFocusTarget(tag: HTMLElement): HTMLElement | null {
  const siblings = [...(tag.parentElement?.children ?? [])]
  const i = siblings.indexOf(tag)
  const removeButtonOf = (el: Element) =>
    el.matches('[data-jimble="tag"]') ? el.querySelector<HTMLElement>(REMOVE_BUTTON) : null
  const next = siblings.slice(i + 1).map(removeButtonOf).find(Boolean)
  const prev = siblings.slice(0, i).reverse().map(removeButtonOf).find(Boolean)
  return next ?? prev ?? tag.closest<HTMLElement>('[data-jimble="tag-group"]')
}

/** 外した要素が消えて、フォーカスが行き場を失っているか */
function focusIsLost(): boolean {
  const active = document.activeElement
  return !active || active === document.body || !active.isConnected
}

/**
 * もの・条件に付ける、外せる名札（絞り込みの条件・付けたラベル・選んだ宛先）。状態を示すなら `Badge`。
 *
 * - `removable` を付けると×のボタンを出す（名前は「ラベル を外す」）。×にフォーカスがある間は Delete・Backspace でも外せる。
 * - 外すと `onRemove(value)` が呼ばれる。親が一覧から外してタグが消えると、フォーカスは次のタグの×、
 *   無ければ前のタグの×、どちらも無ければ `TagGroup` に移る。
 *
 * @cssprop [--jimble-tag-bg=var(--jimble-color-surface)] - 背景色
 * @cssprop [--jimble-tag-text=var(--jimble-color-text)] - 文字色
 * @cssprop [--jimble-tag-border=var(--jimble-color-ring-control)] - 枠の色
 * @cssprop [--jimble-tag-radius=var(--jimble-radius-sm)] - 角丸
 */
export function Tag({
  value,
  removable = false,
  size = 'md',
  onRemove,
  className,
  classNames,
  children,
  ref,
  ...rest
}: TagProps) {
  const t = useTranslate()
  const rootRef = useRef<HTMLSpanElement>(null)
  const mergedRef = useMergedRef(rootRef, ref)
  // 外すときに決めた、次のフォーカスの行き先。タグが消えたとき（アンマウント）に使う
  const pendingFocus = useRef<HTMLElement | null>(null)

  useEffect(
    () => () => {
      const target = pendingFocus.current
      if (target?.isConnected && focusIsLost()) target.focus()
    },
    [],
  )

  const known: TagSize = size in SIZE ? size : 'md'
  const label = textOf(children)

  const remove = () => {
    const root = rootRef.current
    pendingFocus.current = root ? nextFocusTarget(root) : null
    onRemove?.(value ?? label)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'Delete' && e.key !== 'Backspace') return
    e.preventDefault()
    remove()
  }

  return (
    <span
      data-jimble="tag"
      data-part="base"
      data-size={known}
      {...rest}
      ref={mergedRef}
      className={cx(
        BASE,
        SIZE[known],
        removable ? END_REMOVABLE[known] : END[known],
        classNames?.base,
        className,
      )}
    >
      <span data-part="label" className={cx('jb:min-w-0 jb:truncate', classNames?.label)}>
        {children}
      </span>
      {removable ? (
        <button
          type="button"
          data-part="remove-button"
          className={cx(REMOVE_BASE, REMOVE[known], classNames?.['remove-button'])}
          aria-label={t('tag.remove', { label })}
          onClick={remove}
          onKeyDown={onKeyDown}
        >
          {renderIcon(xMark, REMOVE_ICON[known])}
        </button>
      ) : null}
    </span>
  )
}

export type TagGroupPart = 'base'

export interface TagGroupProps extends ComponentPropsWithRef<'div'> {
  /** 群の名前（例: 絞り込みの条件）。付けると `role="group"` の名前になる */
  label?: string
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<TagGroupPart, string>>
}

/**
 * タグを折り返して並べる。最後のタグを外したときは、フォーカスがここに移る。
 *
 * @cssprop [--jimble-tag-group-gap=calc(var(--jimble-spacing) * 1.5)] - タグの間隔
 */
export function TagGroup({ label, className, classNames, children, ...rest }: TagGroupProps) {
  const name = label?.trim()
  return (
    <div
      data-jimble="tag-group"
      data-part="base"
      tabIndex={-1}
      role={name ? 'group' : undefined}
      aria-label={name || undefined}
      {...rest}
      className={cx(
        'jimble jb:flex jb:flex-wrap jb:items-center jb:gap-(--jimble-tag-group-gap,calc(var(--_t-spacing)*1.5)) ' +
          'jb:rounded-sm jb:outline jb:outline-2 jb:outline-offset-2 jb:outline-transparent jb:focus-visible:outline-focus',
        classNames?.base,
        className,
      )}
    >
      {children}
    </div>
  )
}
