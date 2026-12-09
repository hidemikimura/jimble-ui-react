import { useEffect, useRef, useState, type ComponentPropsWithRef, type ReactNode } from 'react'
import { cx } from '../../internal/cx'

export type CardPart = 'base' | 'header' | 'body' | 'footer'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
// 元の host（display: block）と base を 1 つの要素にまとめる。
// 枠（inset の ring）は要素自身、影は ::before で描く（影を none にしても枠が消えない）。
const BASE =
  'jimble jb:block jb:bg-surface jb:text-fg jb:[--_shadow:var(--jimble-card-shadow,var(--_t-shadow-sm))] ' +
  'jb:relative jb:isolate jb:before:pointer-events-none jb:before:absolute jb:before:inset-0 jb:before:-z-10 ' +
  'jb:before:rounded-[inherit] jb:before:[box-shadow:var(--_shadow)] jb:ring-1 jb:ring-inset jb:ring-line-card ' +
  'jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:[border-radius:var(--jimble-card-radius,var(--_t-radius-card))]'
const SECTION = 'jb:p-(--jimble-card-padding,calc(var(--_t-spacing)*4))'
const DIVIDER = 'jb:h-px jb:bg-line-divider'
const SENTINEL = 'jb:pointer-events-none jb:h-px jb:-mb-px'
const STICKY_HEADER =
  'jb:sticky jb:top-(--jimble-card-sticky-offset,0) jb:z-(--jimble-z-sticky,10) jb:bg-(--jimble-card-sticky-bg,var(--_t-color-surface)) ' +
  'jb:[border-top-left-radius:inherit] jb:[border-top-right-radius:inherit]'
const STICKY_FOOTER =
  'jb:sticky jb:bottom-(--jimble-card-sticky-offset,0) jb:z-(--jimble-z-sticky,10) jb:bg-(--jimble-card-sticky-bg,var(--_t-color-surface)) ' +
  'jb:[border-bottom-left-radius:inherit] jb:[border-bottom-right-radius:inherit]'
const STUCK_HEADER_SHADOW =
  'jb:[box-shadow:var(--jimble-card-sticky-shadow,0_4px_6px_-4px_rgb(0_0_0/0.15))]'
const STUCK_FOOTER_SHADOW =
  'jb:[box-shadow:var(--jimble-card-sticky-shadow,0_-4px_6px_-4px_rgb(0_0_0/0.15))]'

/** 本来の位置からずれていると判断する距離（px） */
const DISPLACED_THRESHOLD = 0.5

export interface CardProps extends ComponentPropsWithRef<'div'> {
  /** ヘッダー（見出しや操作）。元の header スロット。渡したときだけ描画する */
  header?: ReactNode
  /** フッター（操作ボタンなど）。元の footer スロット。渡したときだけ描画する */
  footer?: ReactNode
  /** フッターを、スクロールする親の下端に貼り付ける */
  stickyFooter?: boolean
  /** ヘッダーを、スクロールする親の上端に貼り付ける */
  stickyHeader?: boolean
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<CardPart, string>>
}

function hasContent(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== ''
}

/** 目印（本来の位置）より、直後の要素の実際の位置がずれていれば、貼り付いている */
function isDisplaced(sentinel: HTMLElement | null, direction: 1 | -1): boolean {
  const wrap = sentinel?.nextElementSibling
  if (!sentinel || !wrap) return false
  const delta = wrap.getBoundingClientRect().top - sentinel.getBoundingClientRect().top
  return delta * direction > DISPLACED_THRESHOLD
}

/**
 * 貼り付き判定: 本来の位置に置いた目印（高さ 1px）が、見える範囲を出入りするたびに、
 * ヘッダー・フッターの実際の位置が、目印からずれているか（＝貼り付いているか）を調べる。
 */
function useStuck(stickyHeader: boolean, stickyFooter: boolean) {
  const headerSentinel = useRef<HTMLDivElement>(null)
  const footerSentinel = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState({ header: false, footer: false })

  useEffect(() => {
    if ((!stickyHeader && !stickyFooter) || typeof IntersectionObserver === 'undefined') {
      setStuck({ header: false, footer: false })
      return
    }
    const observer = new IntersectionObserver(
      () => {
        const next = {
          header: stickyHeader && isDisplaced(headerSentinel.current, 1),
          footer: stickyFooter && isDisplaced(footerSentinel.current, -1),
        }
        setStuck((prev) =>
          prev.header === next.header && prev.footer === next.footer ? prev : next,
        )
      },
      { threshold: [0, 1] },
    )
    if (stickyHeader && headerSentinel.current) observer.observe(headerSentinel.current)
    if (stickyFooter && footerSentinel.current) observer.observe(footerSentinel.current)
    return () => observer.disconnect()
  }, [stickyHeader, stickyFooter])

  return { stuck, headerSentinel, footerSentinel }
}

/**
 * 関連する情報をまとめる面。ヘッダー・フッターは中身があるときだけ描画する。
 * 枠の色は `--jimble-color-ring-card`、ヘッダー・フッターの区切り線の色は `--jimble-color-ring-divider` で変える。
 *
 * `stickyFooter` を付けると、スクロールしてもフッターが、スクロールする親（またはウィンドウ）の下端に貼り付く。
 * `stickyHeader` はヘッダーを上端に貼り付ける。貼り付いている間は root に `data-stuck-footer` / `data-stuck-header`
 * が付き、上（下）に影が出る。貼り付かない（カード全体が見えている）ときの見た目は、付けないときと同じ。
 *
 * @cssprop [--jimble-card-radius=var(--jimble-radius-card)] - 角丸
 * @cssprop [--jimble-card-padding=4 単位(1rem)] - 各領域の内側の余白
 * @cssprop [--jimble-card-shadow=var(--jimble-shadow-sm)] - 影
 * @cssprop [--jimble-card-sticky-offset=0] - 貼り付くときの、スクロールする親の端からの距離
 * @cssprop [--jimble-card-sticky-bg=var(--jimble-color-surface)] - 貼り付くヘッダー・フッターの背景
 * @cssprop [--jimble-card-sticky-shadow=弱い影] - 貼り付いている間の、境界の影
 */
export function Card({
  header,
  footer,
  stickyFooter = false,
  stickyHeader = false,
  className,
  classNames,
  children,
  ...rest
}: CardProps) {
  const showHeader = hasContent(header)
  const showFooter = hasContent(footer)
  const isStickyHeader = stickyHeader && showHeader
  const isStickyFooter = stickyFooter && showFooter
  const { stuck, headerSentinel, footerSentinel } = useStuck(isStickyHeader, isStickyFooter)

  return (
    <div
      data-jimble="card"
      data-part="base"
      data-stuck-header={stuck.header || undefined}
      data-stuck-footer={stuck.footer || undefined}
      {...rest}
      className={cx(BASE, classNames?.base, className)}
    >
      {isStickyHeader ? (
        <div ref={headerSentinel} data-sentinel="header" className={SENTINEL} aria-hidden="true" />
      ) : null}
      {showHeader ? (
        <div
          className={cx(isStickyHeader && STICKY_HEADER, stuck.header && STUCK_HEADER_SHADOW) || undefined}
        >
          <div data-part="header" className={cx(SECTION, classNames?.header)}>
            {header}
          </div>
          <div className={DIVIDER} aria-hidden="true" />
        </div>
      ) : null}
      <div data-part="body" className={cx(SECTION, classNames?.body)}>
        {children}
      </div>
      {isStickyFooter ? (
        <div ref={footerSentinel} data-sentinel="footer" className={SENTINEL} aria-hidden="true" />
      ) : null}
      {showFooter ? (
        <div
          className={cx(isStickyFooter && STICKY_FOOTER, stuck.footer && STUCK_FOOTER_SHADOW) || undefined}
        >
          <div className={DIVIDER} aria-hidden="true" />
          <div data-part="footer" className={cx(SECTION, classNames?.footer)}>
            {footer}
          </div>
        </div>
      ) : null}
    </div>
  )
}
