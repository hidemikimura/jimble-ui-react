import { cx } from '../../internal/cx'
import { ModalDialog, type ModalDialogProps } from './ModalDialog'

export type DialogSize = 'sm' | 'md' | 'lg'

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const SIZE: Record<DialogSize, string> = {
  sm: 'jb:w-[min(calc(100vw_-_2rem),24rem)]',
  md: 'jb:w-[min(calc(100vw_-_2rem),32rem)]',
  lg: 'jb:w-[min(calc(100vw_-_2rem),42rem)]',
}
const DIALOG =
  'jb:m-auto jb:max-h-[calc(100dvh_-_2rem)] jb:max-w-none jb:overflow-visible jb:border-0 jb:bg-transparent jb:p-0 ' +
  'jb:text-fg jb:backdrop:bg-backdrop'
const PANEL =
  'jb:flex jb:max-h-[calc(100dvh_-_2rem)] jb:flex-col jb:bg-surface-overlay jb:shadow-overlay jb:ring-1 jb:ring-inset jb:ring-line ' +
  'jb:outline jb:outline-1 jb:outline-transparent jb:forced-colors:outline-[CanvasText] ' +
  'jb:[border-radius:var(--jimble-dialog-radius,var(--_t-radius-overlay))]'

export interface DialogProps extends ModalDialogProps {
  /** 幅: 24 / 32 / 42rem（画面より狭いときは画面に収まる）。既定は md */
  size?: DialogSize
}

/**
 * モーダルダイアログ。ネイティブの `<dialog>` の `showModal()` を使うので、背面の inert 化・
 * フォーカスの閉じ込め・トップレイヤー表示はブラウザが行う。
 *
 * - Esc・背景クリック・閉じるボタンは、まず `onCloseRequest`（`preventDefault()` で止められる）を呼ぶ。
 * - **IME の変換中の Esc では閉じない**（変換の取り消しになる）。
 * - 閉じたらフォーカスは開く前の要素に戻る。背面のスクロールは止まる（重なっても参照カウント）。
 * - `data-dialog-close` を付けた要素をクリックすると閉じる（reason: action）。
 * - 開いたとき、`data-autofocus`（または `autofocus` 属性）の要素にフォーカスする。
 *   React の `autoFocus` は属性を出さないので、`data-autofocus` を使う。
 *
 * @cssprop [--jimble-backdrop-opacity=50%] - 背後の暗幕の濃さ
 * @cssprop [--jimble-icon-button-hover-bg] / [--jimble-icon-button-hover-fg] - 閉じるボタンにマウスを重ねたときの色
 * @cssprop [--jimble-dialog-radius=var(--jimble-radius-overlay)] - 角丸
 * @cssprop [--jimble-dialog-padding=1rem] - 各領域の内側の余白
 */
export function Dialog({ size = 'md', ...rest }: DialogProps) {
  return (
    <ModalDialog
      {...rest}
      kind="dialog"
      data-size={size}
      dialogClassName={cx(DIALOG, SIZE[size] ?? SIZE.md)}
      panelClassName={PANEL}
    />
  )
}
