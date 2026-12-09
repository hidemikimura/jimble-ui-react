import { useContext, type ComponentPropsWithRef, type ReactNode } from 'react'
import { useTranslate } from '../../i18n'
import { cx } from '../../internal/cx'
import { LIST } from './classes'
import { SidebarCompactContext } from './sidebar-context'

export type SidebarNavPart = 'base' | 'list'

export interface SidebarNavProps extends Omit<ComponentPropsWithRef<'nav'>, 'children'> {
  /** ランドマークの名前。既定は辞書の「メインメニュー」（nav.label）。2 つ以上置くときは変える */
  label?: string
  /**
   * 項目をアイコンだけで表示する（項目名は読み上げに残る。アイコンのない項目は頭文字を出す）。
   * 未指定なら、AppShell の細い表示に従う
   */
  compact?: boolean
  /** NavItem / NavGroup */
  children?: ReactNode
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<SidebarNavPart, string>>
}

/**
 * サイドバーのナビゲーション。`NavItem`（リンク・ボタン）と `NavGroup`（折りたたみ）を並べる。
 * `nav` ランドマークで、名前は `label`（既定「メインメニュー」）。
 * `compact` にすると、項目をアイコンだけの細い表示にする（項目名は読み上げに残る）。
 * `AppShell` の `sidebar` に置くと、サイドバーの細い表示に合わせて自動で切り替わる。
 * 矢印キーの操作は持たない（元と同じく Tab で順に移動する）。
 *
 * @cssprop [--jimble-sidebar-nav-text=var(--jimble-color-text)] - 項目の文字色
 * @cssprop [--jimble-sidebar-nav-icon-color=var(--jimble-color-text-muted)] - アイコンと開閉の矢印の色
 * @cssprop [--jimble-sidebar-nav-current-icon-color=var(--jimble-sidebar-nav-icon-color)] - 現在のページのアイコンの色
 * @cssprop [--jimble-sidebar-nav-icon-size=アイコン自身の大きさ(1.25rem)] - アイコン（`Icon`）の大きさ
 * @cssprop [--jimble-sidebar-nav-hover-bg=var(--jimble-color-surface-sunken)] - マウスを重ねた項目の背景（細い表示の頭文字の背景にも使う）
 * @cssprop [--jimble-sidebar-nav-current-bg=var(--jimble-color-surface-accent)] - 現在のページの背景
 * @cssprop [--jimble-sidebar-nav-current-text=var(--jimble-color-text-accent)] - 現在のページの文字色
 * @cssprop [--jimble-sidebar-nav-ring-focus=var(--jimble-color-ring-focus)] - フォーカスの輪郭の色
 */
export function SidebarNav({
  label,
  compact: compactProp,
  className,
  classNames,
  children,
  ...rest
}: SidebarNavProps) {
  const t = useTranslate()
  const inherited = useContext(SidebarCompactContext)
  const compact = compactProp ?? inherited ?? false
  return (
    <nav
      aria-label={label ?? t('nav.label')}
      data-jimble="sidebar-nav"
      data-part="base"
      data-compact={compact || undefined}
      {...rest}
      className={cx('jimble jb:block', classNames?.base, className)}
    >
      {/* list-style: none の ul は Safari が一覧と読まなくなるので、role を明示する */}
      <ul role="list" data-part="list" className={cx(LIST, classNames?.list)}>
        <SidebarCompactContext.Provider value={compact}>{children}</SidebarCompactContext.Provider>
      </ul>
    </nav>
  )
}
