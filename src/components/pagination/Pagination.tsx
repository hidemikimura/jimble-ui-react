import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react'
import { useTranslate } from '../../i18n'
import { chevronLeft, chevronRight } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'
import { useControllableState } from '../../internal/use-controllable'
import { pageRange } from './page-range'

export type PaginationSize = 'sm' | 'md' | 'lg'
export type PaginationPart = 'base' | 'summary' | 'list' | 'item' | 'current' | 'ellipsis'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const SIZE: Record<PaginationSize, string> = {
  sm: 'jb:min-w-8 jb:h-8 jb:px-2 jb:text-sm',
  md: 'jb:min-w-9 jb:h-9 jb:px-2.5 jb:text-sm',
  lg: 'jb:min-w-10 jb:h-10 jb:px-3 jb:text-base',
}
const ITEM =
  'jb:inline-flex jb:items-center jb:justify-center jb:rounded-md jb:font-medium jb:select-none jb:ring-1 jb:ring-inset ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-2 ' +
  'jb:focus-visible:outline-focus'
// 影は、枠(ring)とは別に、疑似要素 ::before で描く(none を指定しても、枠が消えない)。ボタンと同じ作り
const SHADOW =
  'jb:relative jb:isolate jb:before:pointer-events-none jb:before:absolute jb:before:inset-0 jb:before:-z-10 jb:before:rounded-[inherit] jb:before:[box-shadow:var(--_shadow)] ' +
  'jb:[--_shadow:var(--jimble-pagination-shadow,var(--jimble-button-shadow,var(--_t-shadow-sm)))]'
const NORMAL = 'jb:bg-surface jb:text-fg jb:ring-line-button jb:hover:bg-surface-muted jb:cursor-pointer'
// 強制カラーモードでは背景色が消えるので、輪郭で現在のページを示す（元の host.css）
const CURRENT =
  'jb:bg-primary-600 jb:text-fg-on-primary jb:ring-primary-600 ' +
  'jb:forced-colors:outline-2 jb:forced-colors:outline-solid jb:forced-colors:outline-[Highlight]'
const DISABLED =
  'jb:bg-surface jb:text-fg-disabled jb:ring-line-button jb:opacity-(--jimble-opacity-disabled,0.5) jb:cursor-not-allowed'

export interface PaginationProps extends Omit<ComponentPropsWithRef<'nav'>, 'onChange'> {
  /** 現在のページ（1 始まり。制御） */
  page?: number
  /** 最初のページ（非制御）。既定は 1 */
  defaultPage?: number
  /** ページが選ばれた。リンクのときも呼ばれる。`event.preventDefault()` すると移動しない（リンクの遷移も、非制御のときのページの更新も止まる） */
  onPageChange?: (page: number, event: MouseEvent<HTMLElement>) => void
  /** ページ数。省略すると total と pageSize から求める */
  totalPages?: number
  /** 全件数。pageSize と組み合わせるとページ数と「N 件中 a〜b 件」の表示が決まる */
  total?: number
  /** 1 ページの件数。既定は 20 */
  pageSize?: number
  /** 現在のページの前後に出す番号の数。既定は 1 */
  siblingCount?: number
  /** 指定するとリンクで描画する。`{page}` がページ番号に置き換わる（例: `?page={page}`） */
  hrefTemplate?: string
  /** 指定するとリンクで描画する。ページ番号から href を作る（hrefTemplate より優先） */
  getHref?: (page: number) => string
  /** 大きさ。既定は md */
  size?: PaginationSize
  /** nav の名前。省略すると「ページネーション」（辞書の pagination.label） */
  label?: string
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<PaginationPart, string>>
}

interface ItemOptions {
  label: string
  current?: boolean
  disabled?: boolean
}

/** ページ数（1 以上の整数）。totalPages、無ければ total / pageSize の切り上げ */
function countPages(totalPages: number | undefined, total: number | undefined, pageSize: number): number {
  const n = totalPages ?? (total !== undefined ? Math.ceil(total / pageSize) : 1)
  return Math.max(1, Math.floor(n) || 1)
}

/**
 * ページネーション。ボタン(既定)またはリンク(`hrefTemplate` / `getHref`)で描画する。現在のページは
 * `aria-current="page"`。ページ数は `totalPages`、または `total` と `pageSize` から求める。
 *
 * 状態は data 属性で CSS から選べる: 各項目の `data-current` / `data-disabled`。
 *
 * @cssprop [--jimble-pagination-shadow=var(--jimble-button-shadow)] - ページ・前へ・次へのボタンの影（`none` で影なし）
 */
export function Pagination({
  page,
  defaultPage = 1,
  onPageChange,
  totalPages,
  total,
  pageSize = 20,
  siblingCount = 1,
  hrefTemplate,
  getHref,
  size = 'md',
  label,
  classNames,
  className,
  ...rest
}: PaginationProps) {
  const t = useTranslate()
  const [rawPage, setPage] = useControllableState(page, defaultPage)
  const pages = countPages(totalPages, total, pageSize)
  const current = Math.min(Math.max(1, Math.floor(rawPage) || 1), pages)
  const hrefOf = getHref ?? (hrefTemplate !== undefined ? (p: number) => hrefTemplate.replace(/\{page\}/g, String(p)) : undefined)
  const sizeClass = SIZE[size] ?? SIZE.md

  const go = (target: number, event: MouseEvent<HTMLElement>) => {
    const next = Math.min(Math.max(1, target), pages)
    if (next === current) {
      // 現在のページ: ボタンなら何もしない。リンクは元の版と同じく、そのまま遷移させる（再読み込み）
      if (!hrefOf) event.preventDefault()
      return
    }
    onPageChange?.(next, event)
    // onPageChange で preventDefault() されたら移動しない（リンクの遷移も止まる）
    if (event.defaultPrevented) return
    // 制御されていなければ自分で更新する（リンクで遷移するときも害はない）
    setPage(next)
  }

  const item = (content: ReactNode, target: number, opts: ItemOptions) => {
    const cls = cx(
      ITEM,
      sizeClass,
      opts.disabled ? DISABLED : cx(SHADOW, opts.current ? CURRENT : NORMAL),
      classNames?.item,
      opts.current && classNames?.current,
    )
    const common = {
      'data-part': opts.current ? 'item current' : 'item',
      'data-current': opts.current || undefined,
      'data-disabled': opts.disabled || undefined,
      className: cls,
      'aria-label': opts.label,
      'aria-current': opts.current ? ('page' as const) : undefined,
    }
    if (hrefOf) {
      return (
        <a
          {...common}
          href={opts.disabled ? undefined : hrefOf(target)}
          role={opts.disabled ? 'link' : undefined}
          aria-disabled={opts.disabled || undefined}
          onClick={(e) => (opts.disabled ? e.preventDefault() : go(target, e))}
        >
          {content}
        </a>
      )
    }
    return (
      <button {...common} type="button" disabled={opts.disabled} onClick={(e) => go(target, e)}>
        {content}
      </button>
    )
  }

  const from = total !== undefined ? Math.min((current - 1) * pageSize + 1, total) : 0
  const to = total !== undefined ? Math.min(current * pageSize, total) : 0

  return (
    <nav
      aria-label={label ?? t('pagination.label')}
      data-jimble="pagination"
      data-part="base"
      {...rest}
      className={cx(
        'jimble jb:flex jb:flex-wrap jb:items-center jb:justify-between jb:gap-x-6 jb:gap-y-2',
        classNames?.base,
        className,
      )}
    >
      {total !== undefined ? (
        <p data-part="summary" className={cx('jb:text-sm jb:text-fg-muted', classNames?.summary)}>
          {t('pagination.summary', { total, from, to })}
        </p>
      ) : null}
      <ul data-part="list" className={cx('jb:flex jb:flex-wrap jb:items-center jb:gap-1', classNames?.list)}>
        <li className="jb:flex">
          {item(renderIcon(chevronLeft, 'jb:size-5'), current - 1, {
            label: t('pagination.previous'),
            disabled: current <= 1,
          })}
        </li>
        {pageRange(current, pages, siblingCount).map((p, i) =>
          p === 'ellipsis' ? (
            <li
              key={`ellipsis-${i}`}
              data-part="ellipsis"
              className={cx('jb:px-1 jb:text-fg-muted', classNames?.ellipsis)}
              aria-hidden="true"
            >
              …
            </li>
          ) : (
            <li key={p} className="jb:flex">
              {item(p, p, { label: t('pagination.page', { page: p }), current: p === current })}
            </li>
          ),
        )}
        <li className="jb:flex">
          {item(renderIcon(chevronRight, 'jb:size-5'), current + 1, {
            label: t('pagination.next'),
            disabled: current >= pages,
          })}
        </li>
      </ul>
    </nav>
  )
}
