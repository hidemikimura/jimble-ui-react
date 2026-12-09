import type { DialogSize } from '../dialog/Dialog'
import { ModalDialog, type ModalDialogProps } from '../dialog/ModalDialog'
import { cx } from '../../internal/cx'

export type DrawerPlacement = 'end' | 'start' | 'top' | 'bottom'
export type DrawerSize = DialogSize

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const BASE =
  'jb:max-w-none jb:overflow-visible jb:border-0 jb:bg-transparent jb:p-0 jb:text-fg jb:backdrop:bg-backdrop'
const PLACEMENT: Record<DrawerPlacement, string> = {
  end: 'jb:m-0 jb:h-dvh jb:max-h-none jb:ms-auto',
  start: 'jb:m-0 jb:h-dvh jb:max-h-none jb:me-auto',
  top: 'jb:m-0 jb:mb-auto jb:w-full jb:max-h-none',
  bottom: 'jb:m-0 jb:mt-auto jb:w-full jb:max-h-none',
}
const WIDTH: Record<DrawerSize, string> = {
  sm: 'jb:w-[min(100%,20rem)]',
  md: 'jb:w-[min(100%,28rem)]',
  lg: 'jb:w-[min(100%,40rem)]',
}
const PANEL_BASE =
  'jb:flex jb:flex-col jb:bg-surface-overlay jb:shadow-overlay jb:ring-1 jb:ring-inset jb:ring-line ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:forced-colors:outline-[CanvasText] ' +
  'jb:[--_r:var(--jimble-drawer-radius,var(--_t-radius-overlay))]'
const PANEL: Record<DrawerPlacement, string> = {
  end: 'jb:h-full jb:[border-radius:var(--_r)_0_0_var(--_r)]',
  start: 'jb:h-full jb:[border-radius:0_var(--_r)_var(--_r)_0]',
  top: 'jb:max-h-[80dvh] jb:[border-radius:0_0_var(--_r)_var(--_r)]',
  bottom: 'jb:max-h-[80dvh] jb:[border-radius:var(--_r)_var(--_r)_0_0]',
}

export interface DrawerProps extends ModalDialogProps {
  /** 出る位置。`end`（右。既定）・`start`（左）・`top`・`bottom` */
  placement?: DrawerPlacement
  /** 横幅（start / end のとき）: 20 / 28 / 40rem。既定は md */
  size?: DrawerSize
}

/**
 * 画面の端から出るモーダルのパネル（サイドモーダル・ドロワー・ボトムシート）。
 * `Dialog` と同じくネイティブの `<dialog>` の `showModal()` を使う。開閉・`onCloseRequest`・
 * `data-dialog-close`・`title` / `footer`・フォーカスの閉じ込めと復帰・Esc・背景クリック・IME の扱いは `Dialog` と同じ。
 *
 * - 出入りのスライドは `drawer.css`（`prefers-reduced-motion` では動かさない）。
 * - 開いている間は背面を操作できない（非モーダルは未対応）。
 *
 * @cssprop [--jimble-backdrop-opacity=50%] - 背後の暗幕の濃さ
 * @cssprop [--jimble-drawer-radius=var(--jimble-radius-overlay)] - 画面の内側の角の丸み
 * @cssprop [--jimble-dialog-padding=1rem] - 各領域の内側の余白
 */
export function Drawer({ placement = 'end', size = 'md', ...rest }: DrawerProps) {
  const p: DrawerPlacement = placement in PLACEMENT ? placement : 'end'
  const across = p === 'start' || p === 'end' ? (WIDTH[size] ?? WIDTH.md) : undefined
  return (
    <ModalDialog
      {...rest}
      kind="drawer"
      data-placement={p}
      data-size={size}
      dialogClassName={cx(BASE, PLACEMENT[p], across)}
      panelClassName={cx(PANEL_BASE, PANEL[p])}
    />
  )
}
