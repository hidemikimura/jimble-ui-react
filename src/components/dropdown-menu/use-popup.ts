// メニュー・ポップオーバーで共有する開閉の状態（公開 API ではない）。
// 制御/非制御、Popover API との同期、light dismiss、閉じた理由の通知、トリガーの押し直しを受け持つ。
import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { useControllableState } from '../../internal/use-controllable'
import { hidePopoverSafely, isPopoverOpen, showPopoverSafely } from './popup-trigger'

/** どの部品でも起こる閉じた理由 */
export type CommonCloseReason = 'outside' | 'trigger' | 'api'

export interface UsePopupOptions<R extends string> {
  open: boolean | undefined
  defaultOpen: boolean
  onOpenChange: ((open: boolean) => void) | undefined
  onClose: ((reason: R | CommonCloseReason) => void) | undefined
  /** 部品の root（この外側を押すと閉じる） */
  rootRef: RefObject<HTMLElement | null>
  /** popover の要素 */
  popupRef: RefObject<HTMLElement | null>
  /** 開いた直後（フォーカスを移す） */
  onShown: () => void
  /** 隠す直前（サブメニューを閉じるなど） */
  onBeforeHide?: () => void
}

/** root の中のトリガー（data-part="anchor" の最初の子要素） */
export function triggerOf(root: HTMLElement | null): HTMLElement | null {
  const el = root?.querySelector(':scope > [data-part="anchor"]')?.firstElementChild
  return el instanceof HTMLElement ? el : null
}

export function usePopup<R extends string>(options: UsePopupOptions<R>) {
  const { rootRef, popupRef } = options
  const [open, setOpenState] = useControllableState(options.open, options.defaultOpen, options.onOpenChange)
  const openRef = useRef(open)
  openRef.current = open
  const reasonRef = useRef<R | CommonCloseReason | null>(null)
  const wasOpenOnPointerDown = useRef(false)
  const callbacks = useRef(options)
  callbacks.current = options

  const changeOpen = useCallback(
    (next: boolean) => {
      if (openRef.current === next) return
      openRef.current = next
      setOpenState(next)
    },
    [setOpenState],
  )

  /** 閉じる。描画を待たず同期的に隠す（Tab の既定動作が、まだ表示中の要素へ移らないように） */
  const close = useCallback(
    (reason: R | CommonCloseReason, returnFocus: boolean) => {
      if (!openRef.current) return
      reasonRef.current = reason
      if (returnFocus) triggerOf(rootRef.current)?.focus()
      changeOpen(false)
      callbacks.current.onBeforeHide?.()
      hidePopoverSafely(popupRef.current)
    },
    [changeOpen, rootRef, popupRef],
  )

  // 開閉と popover の同期
  useLayoutEffect(() => {
    const popup = popupRef.current
    if (!popup) return
    const shown = isPopoverOpen(popup)
    if (open && !shown) {
      reasonRef.current = null
      showPopoverSafely(popup)
      callbacks.current.onShown()
    } else if (!open && shown) {
      callbacks.current.onBeforeHide?.()
      hidePopoverSafely(popup)
    }
  }, [open, popupRef])

  // 閉じたことを理由とともに 1 回だけ知らせる（親が open を false にしたときは api）
  const wasOpen = useRef(open)
  useEffect(() => {
    if (wasOpen.current && !open) {
      callbacks.current.onClose?.(reasonRef.current ?? 'api')
      reasonRef.current = null
    }
    wasOpen.current = open
  }, [open])

  // ブラウザの light dismiss（外側のクリック・Esc）を状態へ反映する
  useEffect(() => {
    const popup = popupRef.current
    if (!popup) return
    const onToggle = (event: Event) => {
      const isOpen = (event as ToggleEvent).newState === 'open'
      if (isOpen || !openRef.current) return changeOpen(isOpen)
      reasonRef.current ??= 'outside'
      callbacks.current.onBeforeHide?.()
      changeOpen(false)
    }
    popup.addEventListener('toggle', onToggle)
    return () => popup.removeEventListener('toggle', onToggle)
  }, [changeOpen, popupRef])

  // 開いている間、部品の外側を押したら閉じる（light dismiss と同じ。Popover API の無い環境でも効くように）
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const root = rootRef.current
      if (root && event.target instanceof Node && !root.contains(event.target)) close('outside', false)
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => document.removeEventListener('pointerdown', onPointerDown, true)
  }, [open, close, rootRef])

  // 開いているときにトリガーを押すと、light dismiss が先に閉じてから click が来る。
  // 再び開いてしまわないよう、押した時点の状態を覚えておく
  const onTriggerPointerDown = useCallback(() => {
    wasOpenOnPointerDown.current = openRef.current
    if (openRef.current) reasonRef.current = 'trigger'
  }, [])
  /** トリガーの click。開くべきなら true を返す（開き方は部品が決める） */
  const onTriggerClick = useCallback((): boolean => {
    const wasOpen = wasOpenOnPointerDown.current || openRef.current
    wasOpenOnPointerDown.current = false
    if (wasOpen) {
      close('trigger', true)
      return false
    }
    return true
  }, [close])

  return { open, openRef, changeOpen, close, onTriggerPointerDown, onTriggerClick }
}
