import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx } from '../../internal/cx'

export type EmptyStatePart = 'base' | 'icon' | 'heading' | 'description' | 'actions'
export type EmptyStateLevel = 1 | 2 | 3 | 4 | 5 | 6

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 元の host（display: block）と base（flex）を 1 つの要素にまとめる。
const BASE =
  'jimble jb:flex jb:flex-col jb:items-center jb:gap-3 jb:px-4 jb:text-center ' +
  'jb:[padding-block:var(--jimble-empty-state-padding,calc(var(--_t-spacing)*10))]'
const ICON =
  'jb:mb-1 jb:inline-flex jb:size-12 jb:items-center jb:justify-center jb:rounded-full jb:bg-surface-sunken jb:text-fg-secondary'
const HEADING = 'jb:text-base jb:[font-weight:var(--_t-font-weight-semibold)] jb:text-fg'
const DESCRIPTION = 'jb:max-w-prose jb:text-sm jb:text-fg-muted'
const ACTIONS = 'jb:mt-2 jb:flex jb:flex-wrap jb:justify-center jb:gap-2'

export interface EmptyStateProps extends ComponentPropsWithRef<'div'> {
  /** 見出し（何がないか）。元の heading 属性・title スロット */
  heading?: ReactNode
  /** 説明（理由や、次にすること）。元の description 属性・スロット */
  description?: ReactNode
  /** 上に出すアイコン（飾りとして読み上げない）。元の icon スロット */
  icon?: ReactNode
  /** 操作（ボタン・リンク）。元の actions スロット */
  actions?: ReactNode
  /** 見出しのレベル（1〜6）。既定は 2。置いた場所の見出しの構造に合わせる */
  level?: EmptyStateLevel
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<EmptyStatePart, string>>
}

function hasContent(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== ''
}

/** 見出しのレベルを 1〜6 に収める（誤った値は 2） */
function clampLevel(level: number): EmptyStateLevel {
  return Math.min(6, Math.max(1, Math.round(level) || 2)) as EmptyStateLevel
}

/**
 * 表示するものがないことを伝え、次の一歩を示す（空の一覧・検索の結果なし・まだ作っていない）。
 * 見出し（`heading`）で何がないかを、説明（`description`）で理由や次にすることを書き、
 * 操作（`actions`）に、最初の 1 件を作るボタンなどを置く。`children` は説明の下に置く。
 *
 * - 見出しのレベルは `level`（既定 2）。ネイティブの見出し要素（h1〜h6）で描く。
 * - 検索や絞り込みの結果として出すときは、件数の変化を読み上げで伝えるのは、アプリの役目
 *   （`role="status"` の要素に「0 件」と書くなど）。
 *
 * @cssprop [--jimble-empty-state-padding=calc(var(--jimble-spacing) * 10)] - 上下の余白
 */
export function EmptyState({
  heading,
  description,
  icon,
  actions,
  level = 2,
  className,
  classNames,
  children,
  ...rest
}: EmptyStateProps) {
  const Heading = `h${clampLevel(level)}` as 'h2'
  return (
    <div
      data-jimble="empty-state"
      data-part="base"
      {...rest}
      className={cx(BASE, classNames?.base, className)}
    >
      {hasContent(icon) ? (
        <div data-part="icon" aria-hidden="true" className={cx(ICON, classNames?.icon)}>
          {icon}
        </div>
      ) : null}
      {/* 見出しが無いときは、空の見出し要素を出さない（読み上げで空の見出しになる） */}
      {hasContent(heading) ? (
        <Heading data-part="heading" className={cx(HEADING, classNames?.heading)}>
          {heading}
        </Heading>
      ) : null}
      {hasContent(description) ? (
        <div data-part="description" className={cx(DESCRIPTION, classNames?.description)}>
          {description}
        </div>
      ) : null}
      {children}
      {hasContent(actions) ? (
        <div data-part="actions" className={cx(ACTIONS, classNames?.actions)}>
          {actions}
        </div>
      ) : null}
    </div>
  )
}
