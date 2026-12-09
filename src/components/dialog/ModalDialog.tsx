import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithRef,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
  type SyntheticEvent,
} from 'react'
import { useTranslate } from '../../i18n'
import { xMark } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { warn } from '../../internal/env'
import { getReturnFocusTarget, restoreFocus } from '../../internal/focus'
import { useIme } from '../../internal/ime'
import { popModal, pushModal } from '../../internal/modal-stack'
import { renderIcon } from '../../internal/render-icon'
import { lockScroll, unlockScroll } from '../../internal/scroll-lock'
import { useControllableState } from '../../internal/use-controllable'

// Dialog と Drawer が共有する、ネイティブの <dialog> の showModal() を使うモーダルの本体（公開しない）。
// 元の JimbleDialog に当たる。Drawer はクラスだけを差し替える（元の dialogClasses() / panelClasses()）。

/** 閉じた理由。escape: Esc / backdrop: 背景クリック / action: 閉じるボタン・data-dialog-close / api: open を false にした・ネイティブで閉じた */
export type DialogCloseReason = 'escape' | 'backdrop' | 'action' | 'api'
export type DialogPart = 'base' | 'panel' | 'header' | 'title' | 'close-button' | 'body' | 'description' | 'footer'

/** onCloseRequest に渡す情報。preventDefault() すると閉じない */
export interface DialogCloseRequest {
  reason: Exclude<DialogCloseReason, 'api'>
  preventDefault(): void
}

export interface ModalDialogOwnProps {
  /** 開いているか（制御）。onOpenChange と組で使う */
  open?: boolean
  /** 最初に開いているか（非制御） */
  defaultOpen?: boolean
  /** 利用者の操作（Esc・背景クリック・閉じるボタン・data-dialog-close）で開閉が変わろうとしたとき */
  onOpenChange?: (open: boolean, reason: DialogCloseReason) => void
  /** 閉じようとしている（元の jimble-close-request）。`preventDefault()` すると閉じない */
  onCloseRequest?: (request: DialogCloseRequest) => void
  /** 閉じた（元の jimble-close）。`<form method="dialog">` の returnValue も渡す */
  onClose?: (reason: DialogCloseReason, returnValue: string) => void
  /** 見出し。ダイアログの名前になる（aria-labelledby） */
  title?: ReactNode
  /** 説明。aria-describedby で結び付く（本文の先頭に出す） */
  description?: ReactNode
  /** 確認など、応答が必須のもの。role="alertdialog" になり、背景クリックでは閉じない */
  alert?: boolean
  /** 背景クリックで閉じない */
  staticBackdrop?: boolean
  /** 閉じるボタンを出さない */
  hideCloseButton?: boolean
  /** フッター（操作ボタンなど） */
  footer?: ReactNode
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<DialogPart, string>>
  /** 本文 */
  children?: ReactNode
}

type NativeDialogProps = Omit<
  ComponentPropsWithRef<'dialog'>,
  keyof ModalDialogOwnProps | 'onCancel' | 'title'
>

export type ModalDialogProps = ModalDialogOwnProps & NativeDialogProps

interface ModalDialogInternalProps extends ModalDialogProps {
  /** data-jimble の値（dialog / drawer） */
  kind: 'dialog' | 'drawer'
  /** <dialog> のクラス（大きさ・位置） */
  dialogClassName: string
  /** 面のクラス */
  panelClassName: string
}

// クラス名は完全な文字列リテラルで書く（Tailwind のスキャナが検出できるように）。公開 API ではない。
const PAD = 'jb:p-(--jimble-dialog-padding,calc(var(--_t-spacing)*4))'
const CLOSE =
  'jb:inline-flex jb:size-8 jb:shrink-0 jb:items-center jb:justify-center jb:rounded-md jb:cursor-pointer jb:text-fg-muted ' +
  'jb:hover:[background-color:var(--jimble-icon-button-hover-bg,var(--_t-color-surface-sunken))] ' +
  'jb:hover:[color:var(--jimble-icon-button-hover-fg,var(--_t-color-fg-muted))] jb:outline jb:outline-1 jb:outline-transparent ' +
  'jb:focus-visible:outline-2 jb:focus-visible:outline-offset-1 jb:focus-visible:outline-focus'
/** 開いたときに最初にフォーカスする要素。React の autoFocus は属性を出さないので data-autofocus も受ける */
const AUTOFOCUS = '[autofocus], [data-autofocus]'

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value)
  else if (ref) ref.current = value
}

/**
 * モーダルの本体。開閉の同期・Esc（IME 対応）・背景クリック・data-dialog-close・
 * スクロールロック・モーダルの重なり・フォーカスの復帰を受け持つ。
 */
export function ModalDialog(props: ModalDialogInternalProps) {
  const {
    kind,
    dialogClassName,
    panelClassName,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onCloseRequest,
    onClose,
    title,
    description,
    alert = false,
    staticBackdrop = false,
    hideCloseButton = false,
    footer,
    classNames,
    className,
    children,
    ref,
    onClick,
    onPointerDown,
    ...rest
  } = props
  const t = useTranslate()
  const ime = useIme()
  const [open, setOpen] = useControllableState(openProp, defaultOpen)
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const reasonRef = useRef<DialogCloseReason>('api')
  const returnFocusRef = useRef<Element | null>(null)
  const pointerDownOnBackdrop = useRef(false)
  const openRef = useRef(open)
  openRef.current = open

  // 最新のコールバックを参照する（effect の依存に入れない）
  const callbacks = useRef({ onOpenChange, onCloseRequest, onClose })
  callbacks.current = { onOpenChange, onCloseRequest, onClose }

  const titleId = useId()
  const descriptionId = useId()
  const bodyId = useId()
  const hasTitle = title != null && title !== false && title !== ''
  const hasDescription = description != null && description !== false && description !== ''
  const hasName = hasTitle || !!rest['aria-label'] || !!rest['aria-labelledby']

  useEffect(() => {
    if (!hasName) {
      warn(
        kind === 'drawer' ? 'Drawer' : 'Dialog',
        'title、aria-label、aria-labelledby のいずれかで名前を付けてください。',
      )
    }
  }, [hasName, kind])

  const setRef = useCallback(
    (node: HTMLDialogElement | null) => {
      dialogRef.current = node
      assignRef(ref, node)
    },
    [ref],
  )

  /** 閉じる要求（利用者の操作）。onCloseRequest で止められなければ閉じる */
  const requestClose = useCallback(
    (reason: Exclude<DialogCloseReason, 'api'>) => {
      if (!openRef.current) return
      let prevented = false
      callbacks.current.onCloseRequest?.({ reason, preventDefault: () => (prevented = true) })
      if (prevented) return
      reasonRef.current = reason
      setOpen(false)
      callbacks.current.onOpenChange?.(false, reason)
    },
    [setOpen],
  )

  // open の状態をネイティブの <dialog> に反映する（唯一の真実は open）
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (!open) {
      if (dialog.open) dialog.close()
      return
    }
    if (!dialog.open) {
      reasonRef.current = 'api'
      returnFocusRef.current = getReturnFocusTarget()
      dialog.showModal()
      // autofocus（data-autofocus）があればそこへ。無ければブラウザ既定（最初のフォーカス可能な要素）
      dialog.querySelector<HTMLElement>(AUTOFOCUS)?.focus()
    }
    lockScroll()
    pushModal(dialog)
    return () => {
      unlockScroll()
      popModal(dialog)
    }
  }, [open])

  // 開いたまま取り外された（条件付き描画で消えた）ときも、フォーカスを戻す
  useEffect(() => {
    const dialog = dialogRef.current
    return () => {
      const target = returnFocusRef.current
      queueMicrotask(() => {
        // StrictMode の擬似的な取り外しでは要素は残っているので、戻さない
        if (dialog && !dialog.isConnected && target) restoreFocus(target)
      })
    }
  }, [])

  const handleClose = () => {
    const dialog = dialogRef.current
    const reason = reasonRef.current
    reasonRef.current = 'api'
    const target = returnFocusRef.current
    returnFocusRef.current = null
    // 描画の後に戻す（ネイティブの復帰処理が働かない場合の保険）
    queueMicrotask(() => restoreFocus(target))
    callbacks.current.onClose?.(reason, dialog?.returnValue ?? '')
    // ネイティブ側で閉じられた（form method="dialog" など）場合も、状態を揃える
    if (openRef.current) {
      setOpen(false)
      callbacks.current.onOpenChange?.(false, reason)
    }
  }

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    // ネイティブの閉じる動作は使わず、onCloseRequest を経由する
    event.preventDefault()
    // IME の変換中の Esc は、変換の取り消しであってダイアログを閉じる操作ではない（設計書 R6）
    if (ime.isComposing()) return
    requestClose('escape')
  }

  // 背景クリック: 押下と解放の両方が背景上のときだけ閉じる（テキスト選択のドラッグで閉じるのを防ぐ）
  const handlePointerDown = (event: PointerEvent<HTMLDialogElement>) => {
    pointerDownOnBackdrop.current = event.target === dialogRef.current
    onPointerDown?.(event)
  }
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    onClick?.(event)
    const dialog = dialogRef.current
    const onBackdrop = event.target === dialog && pointerDownOnBackdrop.current
    pointerDownOnBackdrop.current = false
    if (onBackdrop) {
      if (!staticBackdrop && !alert) requestClose('backdrop')
      return
    }
    // data-dialog-close を付けた要素（本文・フッターのボタンなど）のクリックで閉じる
    const target = (event.target as Element | null)?.closest?.('[data-dialog-close]')
    if (target && dialog?.contains(target)) requestClose('action')
  }

  const describedBy = hasDescription ? descriptionId : alert ? bodyId : undefined
  const hasFooter = footer != null && footer !== false

  return (
    <dialog
      role={alert ? 'alertdialog' : undefined}
      aria-labelledby={hasTitle ? titleId : undefined}
      aria-describedby={describedBy}
      {...rest}
      ref={setRef}
      data-jimble={kind}
      data-part="base"
      className={cx('jimble', dialogClassName, classNames?.base, className)}
      onCancel={handleCancel}
      onClose={handleClose}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      onCompositionStart={ime.handlers.onCompositionStart}
      onCompositionEnd={ime.handlers.onCompositionEnd}
    >
      <div data-part="panel" className={cx(panelClassName, classNames?.panel)}>
        <div
          data-part="header"
          className={cx(
            'jb:flex jb:items-start jb:gap-3',
            PAD,
            !hasTitle && hideCloseButton && 'jb:hidden',
            classNames?.header,
          )}
        >
          {hasTitle ? (
            <h2
              data-part="title"
              id={titleId}
              className={cx('jb:min-w-0 jb:flex-1 jb:text-base jb:font-semibold jb:leading-8', classNames?.title)}
            >
              {title}
            </h2>
          ) : (
            // 見出しが無いときは空の h2 を出さない（読み上げで空の見出しになる）。閉じるボタンを右に寄せる余白だけ置く
            <span className="jb:flex-1" aria-hidden="true" />
          )}
          {hideCloseButton ? null : (
            <button
              type="button"
              data-part="close-button"
              className={cx(CLOSE, classNames?.['close-button'])}
              aria-label={t('dialog.close')}
              onClick={() => requestClose('action')}
            >
              {renderIcon(xMark, 'jb:size-5')}
            </button>
          )}
        </div>
        <div
          data-part="body"
          id={bodyId}
          className={cx('jb:min-h-0 jb:overflow-auto jb:text-sm', PAD, hasTitle && 'jb:pt-0', classNames?.body)}
        >
          {hasDescription ? (
            <p
              data-part="description"
              id={descriptionId}
              className={cx('jb:mb-3 jb:text-fg-muted', classNames?.description)}
            >
              {description}
            </p>
          ) : null}
          {children}
        </div>
        {hasFooter ? (
          <div
            data-part="footer"
            className={cx('jb:flex jb:flex-wrap jb:justify-end jb:gap-2', PAD, 'jb:pt-0', classNames?.footer)}
          >
            {footer}
          </div>
        ) : null}
      </div>
    </dialog>
  )
}

