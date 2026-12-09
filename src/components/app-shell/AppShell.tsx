import {
  useEffect,
  useId,
  useRef,
  type ComponentPropsWithRef,
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { useTranslate } from '../../i18n'
import { bars3, xMark } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'
import { useControllableState } from '../../internal/use-controllable'
import { ModalDialog } from '../dialog/ModalDialog'
import { SidebarCompactContext } from '../sidebar-nav/sidebar-context'
import { keepFocusVisible, useSidebarPeek, useWideScreen } from './use-app-shell'

export type AppShellPart =
  | 'base'
  | 'skip-link'
  | 'banner'
  | 'header'
  | 'menu-button'
  | 'toggle-button'
  | 'sidebar'
  | 'sidebar-panel'
  | 'drawer'
  | 'close-button'
  | 'main'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const BASE =
  'jimble jb:grid jb:min-h-dvh jb:grid-cols-1 jb:grid-rows-[auto_auto_1fr] jb:bg-surface-muted jb:text-fg ' +
  'jb:md:transition-[grid-template-columns] jb:md:duration-150 jb:motion-reduce:transition-none ' +
  'jb:[--_hh:var(--jimble-app-shell-header-height,3.5rem)] ' +
  'jb:[--_ring-header:var(--jimble-app-shell-header-ring,var(--_t-color-line))] ' +
  'jb:[--_ring-sidebar:var(--jimble-app-shell-sidebar-ring,var(--_t-color-line))]'
const COLS_WIDE = 'jb:md:grid-cols-[var(--jimble-app-shell-sidebar-width,16rem)_minmax(0,1fr)]'
const COLS_RAIL = 'jb:md:grid-cols-[var(--jimble-app-shell-sidebar-collapsed-width,4rem)_minmax(0,1fr)]'
const SKIP_LINK =
  'jb:sr-only jb:focus:not-sr-only jb:focus:fixed jb:focus:start-2 jb:focus:top-2 jb:focus:z-(--jimble-z-drawer,20) ' +
  'jb:focus:rounded-md jb:focus:bg-surface jb:focus:px-3 jb:focus:py-2 jb:focus:text-sm jb:focus:shadow-lg ' +
  'jb:focus:outline jb:focus:outline-2 jb:focus:outline-focus'
const HEADER =
  'jb:sticky jb:top-0 jb:z-(--jimble-z-sticky,10) jb:col-span-full jb:flex jb:h-(--_hh) jb:items-center jb:gap-3 jb:px-4 ' +
  'jb:shadow-sm jb:ring-1 jb:ring-inset jb:ring-(--_ring-header) ' +
  'jb:[background-color:var(--jimble-app-shell-header-bg,var(--_t-color-surface))] ' +
  'jb:[color:var(--jimble-app-shell-header-text,var(--_t-color-fg))] ' +
  'jb:forced-colors:border jb:forced-colors:border-[CanvasText]'
const SIDEBAR =
  'jb:sticky jb:top-(--_hh) jb:hidden jb:h-[calc(100dvh_-_var(--_hh))] ' +
  'jb:[background-color:var(--jimble-app-shell-sidebar-bg,var(--_t-color-surface))] ' +
  'jb:ring-1 jb:ring-inset jb:ring-(--_ring-sidebar) jb:md:block ' +
  'jb:forced-colors:border jb:forced-colors:border-[CanvasText]'
/** 細いサイドバーの中身。マウスを重ねると、本文に重なるように広がる（列の幅は変えない） */
const PANEL_RAIL =
  'jb:absolute jb:inset-y-0 jb:start-0 jb:overflow-x-hidden jb:overflow-y-auto jb:p-3 ' +
  'jb:[background-color:var(--jimble-app-shell-sidebar-bg,var(--_t-color-surface))] jb:ring-1 jb:ring-inset jb:ring-(--_ring-sidebar) ' +
  'jb:transition-[width] jb:duration-150 jb:motion-reduce:transition-none ' +
  'jb:forced-colors:border jb:forced-colors:border-[CanvasText]'
const PANEL_PEEK = 'jb:w-(--jimble-app-shell-sidebar-width,16rem) jb:shadow-overlay'
const ICON_BUTTON =
  'jb:inline-flex jb:size-9 jb:shrink-0 jb:items-center jb:justify-center jb:rounded-md jb:cursor-pointer jb:text-inherit ' +
  'jb:hover:[background-color:var(--jimble-app-shell-header-hover-bg,var(--_t-color-surface-sunken))] ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:focus-visible:outline-2 jb:focus-visible:outline-offset-1 jb:focus-visible:outline-focus'
const MAIN =
  'jb:min-w-0 jb:outline-none jb:p-(--jimble-app-shell-main-padding,calc(var(--_t-spacing)*4)) ' +
  'jb:md:p-(--jimble-app-shell-main-padding,calc(var(--_t-spacing)*6))'
/** 狭い画面のドロワー。画面の左端に付ける（UA の既定は中央寄せ）。出入りの動きは drawer.css（data-placement="start"） */
const DRAWER =
  'jb:m-0 jb:me-auto jb:h-dvh jb:max-h-none jb:w-[min(20rem,calc(100vw_-_3rem))] jb:max-w-none jb:overflow-auto jb:border-0 jb:p-0 ' +
  'jb:text-fg jb:shadow-overlay jb:backdrop:bg-backdrop ' +
  'jb:[background-color:var(--jimble-app-shell-sidebar-bg,var(--_t-color-surface))]'
const DRAWER_PANEL = 'jb:flex jb:h-full jb:flex-col'
// ModalDialog の本文の余白（--jimble-dialog-padding）は使わない
const DRAWER_BODY = 'jb:flex jb:flex-1 jb:flex-col jb:p-0! jb:text-base'

export interface AppShellProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** ヘッダーの内容（ロゴ、検索、ユーザーメニューなど）。元の header スロット */
  header?: ReactNode
  /** サイドバーの内容（SidebarNav など）。元の sidebar スロット */
  sidebar?: ReactNode
  /** ヘッダーの上に、幅いっぱいで出す知らせ（Banner など）。スクロールすると流れて消える。元の banner スロット */
  banner?: ReactNode
  /** 本文（main の中）。本文の中に自分で `<main>` を書かない */
  children?: ReactNode
  /** 狭い画面で、サイドバーのドロワーを開いているか（制御）。onSidebarOpenChange と組で使う */
  sidebarOpen?: boolean
  /** 最初にドロワーを開いているか（非制御） */
  defaultSidebarOpen?: boolean
  /** ドロワーの開閉が変わろうとしたとき（元の jimble-open / jimble-close）。広い画面になって閉じたときも呼ぶ */
  onSidebarOpenChange?: (open: boolean) => void
  /** ヘッダーに、サイドバーの幅を切り替えるボタンを出す（広い画面のみ） */
  sidebarCollapsible?: boolean
  /** サイドバーを、アイコンだけの細い表示にしているか（制御。広い画面のみ）。onSidebarToggle と組で使う */
  sidebarCollapsed?: boolean
  /** 最初に細い表示にするか（非制御） */
  defaultSidebarCollapsed?: boolean
  /** 切り替えボタンで、細い / 広いが切り替わったとき（元の jimble-sidebar-toggle）。状態の保存はアプリの役目 */
  onSidebarToggle?: (collapsed: boolean) => void
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<AppShellPart, string>>
}

/**
 * 管理画面の枠組み: 上部のヘッダー、左のサイドバー、本文。ページに 1 つだけ置く。
 *
 * - 広い画面（48rem 以上）ではサイドバーを常に表示する。
 * - 狭い画面ではサイドバーを閉じ、ヘッダーのボタンで**モーダルのドロワー**（ネイティブの `<dialog>`）として開く。
 *   Esc・背景クリック・閉じるボタン・サイドバーのリンクのクリックで閉じる。閉じるとフォーカスはボタンに戻る。
 * - ヘッダーは上に固定される。キーボードのフォーカスが固定ヘッダーの下に隠れる場合は、自動でスクロールを補正する（WCAG 2.4.11）。
 * - 先頭に「本文へ移動」のスキップリンクを持つ。
 * - `sidebarCollapsible` を付けると、ヘッダーのボタンで、サイドバーを「アイコンだけの細い表示」と「広い表示」に切り替えられる
 *   （広い画面のみ）。細い表示でも、マウスを重ねる・キーボードでフォーカスすると本文に重なるように広がる。
 *   中の `SidebarNav` には、context で細い表示かどうかが伝わる。
 *
 * サイドバーの内容は、広い画面では左の列、狭い画面ではドロワーの中に描く（画面幅が変わると作り直される）。
 *
 * @cssprop [--jimble-app-shell-header-height=3.5rem] - ヘッダーの高さ
 * @cssprop [--jimble-app-shell-sidebar-width=16rem] - サイドバーの幅（細い表示でマウスを重ねたときに広がる幅も同じ）
 * @cssprop [--jimble-app-shell-sidebar-collapsed-width=4rem] - 細い表示のサイドバーの幅
 * @cssprop [--jimble-app-shell-main-padding=4 単位(1rem)、広い画面は 6 単位] - 本文の余白
 * @cssprop [--jimble-app-shell-header-bg=var(--jimble-color-surface)] - ヘッダーの背景
 * @cssprop [--jimble-app-shell-header-text=var(--jimble-color-text)] - ヘッダーの文字色（ヘッダーの中のボタンにも効く）
 * @cssprop [--jimble-app-shell-header-hover-bg=var(--jimble-color-surface-sunken)] - ヘッダーの中のボタンにマウスを重ねたときの背景
 * @cssprop [--jimble-app-shell-header-ring=var(--jimble-color-ring)] - ヘッダーの縁の色
 * @cssprop [--jimble-app-shell-sidebar-bg=var(--jimble-color-surface)] - サイドバーの背景（ドロワー・広がった細い表示も同じ）
 * @cssprop [--jimble-app-shell-sidebar-ring=var(--jimble-color-ring)] - サイドバーの縁の色
 */
export function AppShell({
  header,
  sidebar,
  banner,
  children,
  sidebarOpen,
  defaultSidebarOpen = false,
  onSidebarOpenChange,
  sidebarCollapsible = false,
  sidebarCollapsed,
  defaultSidebarCollapsed = false,
  onSidebarToggle,
  className,
  classNames,
  onFocus,
  ...rest
}: AppShellProps) {
  const t = useTranslate()
  const wide = useWideScreen()
  const [open, setOpen] = useControllableState(sidebarOpen, defaultSidebarOpen, onSidebarOpenChange)
  const [collapsed, setCollapsed] = useControllableState(
    sidebarCollapsed,
    defaultSidebarCollapsed,
    onSidebarToggle,
  )
  const sidebarId = useId()
  const mainId = useId()
  const headerRef = useRef<HTMLElement>(null)
  const sidebarRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLElement>(null)

  // 細い表示か（広い画面で、折りたたんでいる）。狭い画面のドロワーは常に広い表示
  const rail = wide && collapsed
  const { peek, handlers } = useSidebarPeek(rail, sidebarRef)
  const drawerOpen = open && !wide

  // 広くなったらドロワーは閉じる
  useEffect(() => {
    if (wide && open) setOpen(false)
  }, [wide, open, setOpen])

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    onFocus?.(event)
    if (!drawerOpen) keepFocusVisible(event.target, headerRef.current)
  }

  const focusMain = () => mainRef.current?.focus()

  // ドロワーの中のリンクをたどったら閉じる（ルーターのリンクも a[href] として描かれる）
  const handleDrawerClick = (event: MouseEvent<HTMLDialogElement>) => {
    const link = (event.target as Element | null)?.closest?.('a[href]')
    if (link && event.currentTarget.contains(link)) setOpen(false)
  }

  const drawerLabel = open ? t('shell.closeMenu') : t('shell.openMenu')

  return (
    <div
      data-jimble="app-shell"
      data-part="base"
      data-wide={wide || undefined}
      data-sidebar-open={drawerOpen || undefined}
      data-sidebar-collapsed={collapsed || undefined}
      data-peek={peek || undefined}
      {...rest}
      onFocus={handleFocus}
      className={cx(BASE, rail ? COLS_RAIL : COLS_WIDE, classNames?.base, className)}
    >
      <button type="button" data-part="skip-link" className={cx(SKIP_LINK, classNames?.['skip-link'])} onClick={focusMain}>
        {t('shell.skipToContent')}
      </button>
      <div data-part="banner" className={cx('jb:col-span-full', classNames?.banner)}>
        {banner}
      </div>
      <header ref={headerRef} data-part="header" className={cx(HEADER, classNames?.header)}>
        {wide ? (
          sidebarCollapsible ? (
            <button
              type="button"
              data-part="toggle-button"
              className={cx(ICON_BUTTON, classNames?.['toggle-button'])}
              aria-label={t('shell.toggleSidebar')}
              aria-expanded={!collapsed}
              aria-controls={sidebarId}
              onClick={() => setCollapsed(!collapsed)}
            >
              {renderIcon(bars3, 'jb:size-6')}
            </button>
          ) : null
        ) : (
          <button
            type="button"
            data-part="menu-button"
            className={cx(ICON_BUTTON, classNames?.['menu-button'])}
            aria-label={t('shell.openMenu')}
            aria-expanded={drawerOpen}
            onClick={() => setOpen(true)}
          >
            {renderIcon(bars3, 'jb:size-6')}
          </button>
        )}
        <div className="jb:flex jb:min-w-0 jb:flex-1 jb:items-center jb:gap-3">{header}</div>
      </header>
      <div
        ref={sidebarRef}
        id={sidebarId}
        data-part="sidebar"
        className={cx(
          SIDEBAR,
          rail ? peek && 'jb:z-(--jimble-z-drawer,20)' : 'jb:overflow-auto jb:p-3',
          classNames?.sidebar,
        )}
        {...handlers}
      >
        <div
          data-part="sidebar-panel"
          className={cx(rail && PANEL_RAIL, rail && (peek ? PANEL_PEEK : 'jb:w-full'), classNames?.['sidebar-panel'])}
        >
          {wide ? (
            <SidebarCompactContext.Provider value={rail && !peek}>{sidebar}</SidebarCompactContext.Provider>
          ) : null}
        </div>
      </div>
      <main ref={mainRef} id={mainId} tabIndex={-1} data-part="main" className={cx(MAIN, classNames?.main)}>
        {children}
      </main>
      <ModalDialog
        kind="drawer"
        data-placement="start"
        aria-label={drawerLabel}
        open={drawerOpen}
        onOpenChange={(next) => {
          if (!next) setOpen(false)
        }}
        hideCloseButton
        dialogClassName={cx(DRAWER, classNames?.drawer)}
        panelClassName={DRAWER_PANEL}
        classNames={{ body: DRAWER_BODY }}
        onClick={handleDrawerClick}
      >
        <div className="jb:flex jb:h-(--_hh) jb:shrink-0 jb:items-center jb:justify-end jb:px-4">
          <button
            type="button"
            data-part="close-button"
            data-dialog-close
            className={cx(ICON_BUTTON, classNames?.['close-button'])}
            aria-label={t('shell.closeMenu')}
          >
            {renderIcon(xMark, 'jb:size-6')}
          </button>
        </div>
        <div className="jb:min-h-0 jb:flex-1 jb:overflow-auto jb:p-3">
          {wide ? null : (
            <SidebarCompactContext.Provider value={false}>{sidebar}</SidebarCompactContext.Provider>
          )}
        </div>
      </ModalDialog>
    </div>
  )
}
