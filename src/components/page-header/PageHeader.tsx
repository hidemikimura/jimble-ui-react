import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx } from '../../internal/cx'

export type PageHeaderPart = 'base' | 'breadcrumb' | 'heading' | 'description' | 'actions'
export type PageHeaderLevel = 1 | 2 | 3 | 4 | 5 | 6

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 元の host（display: block）と base（flex の縦並び）を 1 つの要素にまとめる。
const BASE = 'jimble jb:flex jb:flex-col jb:gap-2'
const ROW = 'jb:flex jb:flex-wrap jb:items-start jb:justify-between jb:gap-x-4 jb:gap-y-3'
const HEADING =
  'jb:text-xl jb:[font-weight:var(--jimble-page-header-heading-weight,var(--_t-font-weight-semibold))] jb:text-fg'
const DESCRIPTION = 'jb:mt-1 jb:text-sm jb:text-fg-muted'
const ACTIONS = 'jb:flex jb:flex-wrap jb:items-center jb:gap-2'

const HEADING_TAGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const

export interface PageHeaderProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  /** 見出し（元の heading 属性と title スロット） */
  heading?: ReactNode
  /** 見出しのレベル（1〜6）。ページ全体の見出し階層に合わせる。既定は 1 */
  level?: PageHeaderLevel
  /** 説明（元の description 属性とスロット）。渡したときだけ描画する */
  description?: ReactNode
  /** パンくず（Breadcrumb）。元の breadcrumb スロット。渡したときだけ描画する */
  breadcrumb?: ReactNode
  /** 右側の操作ボタン。元の actions スロット。渡したときだけ描画する */
  actions?: ReactNode
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<PageHeaderPart, string>>
  /** 見出しの下に置くもの（タブなど）。元の既定スロット */
  children?: ReactNode
}

function hasContent(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== ''
}

/** 範囲外・小数のレベルを 1〜6 に収める（元と同じ規則） */
function clampLevel(level: number): PageHeaderLevel {
  return Math.min(6, Math.max(1, Math.round(level) || 1)) as PageHeaderLevel
}

/**
 * ページの見出し領域。パンくず・見出し・説明・操作ボタンを並べる。
 * 見出しはネイティブの `h1`〜`h6`（`level`、既定 1）で描画する。
 *
 * @cssprop [--jimble-page-header-heading-weight=var(--jimble-font-weight-semibold)] - 見出しの文字の太さ
 */
export function PageHeader({
  heading,
  level = 1,
  description,
  breadcrumb,
  actions,
  classNames,
  className,
  children,
  ...rest
}: PageHeaderProps) {
  const Heading = HEADING_TAGS[clampLevel(level) - 1]!
  return (
    <div data-jimble="page-header" data-part="base" {...rest} className={cx(BASE, classNames?.base, className)}>
      {hasContent(breadcrumb) ? (
        <div data-part="breadcrumb" className={classNames?.breadcrumb}>
          {breadcrumb}
        </div>
      ) : null}
      <div className={ROW}>
        <div className="jb:min-w-0 jb:flex-1">
          <Heading data-part="heading" className={cx(HEADING, classNames?.heading)}>
            {heading}
          </Heading>
          {hasContent(description) ? (
            <div data-part="description" className={cx(DESCRIPTION, classNames?.description)}>
              {description}
            </div>
          ) : null}
        </div>
        {hasContent(actions) ? (
          <div data-part="actions" className={cx(ACTIONS, classNames?.actions)}>
            {actions}
          </div>
        ) : null}
      </div>
      {children}
    </div>
  )
}
