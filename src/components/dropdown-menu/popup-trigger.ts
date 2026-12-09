// メニュー・ポップオーバーで共有する、トリガーと Popover API の小さな道具（公開 API ではない）。
// 元の applyPopupAria（jimble-dropdown-menu.ts）に当たる。
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react'
import { warn } from '../../internal/env'

export type PopupPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'
export const PLACEMENTS: readonly PopupPlacement[] = ['bottom-start', 'bottom-end', 'top-start', 'top-end']

/** placement を既知の値にそろえる（不明なら bottom-start） */
export function knownPlacement(placement: string | undefined): PopupPlacement {
  return PLACEMENTS.includes(placement as PopupPlacement) ? (placement as PopupPlacement) : 'bottom-start'
}

/** useId の値を CSS の識別子（anchor-name）に使える形にする */
export function toIdent(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '')
}

/** popover が開いているか（:popover-open を解釈できない環境では false） */
export function isPopoverOpen(el: Element | null | undefined): boolean {
  if (!el) return false
  try {
    return el.matches(':popover-open')
  } catch {
    return false
  }
}

/** popover を開く（開いていれば何もしない。表示できない状態では無視する） */
export function showPopoverSafely(el: HTMLElement | null | undefined): void {
  if (!el || isPopoverOpen(el) || typeof el.showPopover !== 'function') return
  try {
    el.showPopover()
  } catch {
    // 切り離された要素など
  }
}

/** popover を閉じる（閉じていれば何もしない） */
export function hidePopoverSafely(el: HTMLElement | null | undefined): void {
  if (!el || !isPopoverOpen(el) || typeof el.hidePopover !== 'function') return
  try {
    el.hidePopover()
  } catch {
    // 切り離された要素など
  }
}

type TriggerProps = {
  id?: string
  'aria-haspopup'?: string
  'aria-expanded'?: boolean
  'aria-controls'?: string
}

/** トリガーの要素に付いている id（無ければ undefined） */
export function triggerIdOf(trigger: ReactNode): string | undefined {
  return isValidElement<TriggerProps>(trigger) ? trigger.props.id : undefined
}

/**
 * トリガーに、ポップアップを開くことを伝える ARIA 属性（aria-haspopup / aria-expanded / aria-controls）と id を足す。
 * Button などの部品は、残りの props をネイティブのボタンへ渡すので、そのまま届く。
 */
export function withPopupAria(
  component: string,
  trigger: ReactNode,
  aria: { haspopup: 'menu' | 'dialog'; expanded: boolean; controls: string; id: string },
): ReactNode {
  if (!isValidElement<TriggerProps>(trigger)) {
    if (trigger != null) warn(component, 'trigger には要素（Button など）を 1 つ渡してください。')
    return trigger
  }
  return cloneElement(trigger as ReactElement<TriggerProps>, {
    id: aria.id,
    'aria-haspopup': aria.haspopup,
    'aria-expanded': aria.expanded,
    'aria-controls': aria.controls,
  })
}
