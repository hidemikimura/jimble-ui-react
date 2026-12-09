// メニューの DOM をたどる道具（公開 API ではない）。
// 項目（role="menuitem"）の中に、そのサブメニュー（role="menu"、data-part="submenu"）が入れ子になる。
import { hidePopoverSafely, isPopoverOpen, showPopoverSafely } from './popup-trigger'

const ITEM_OR_MENU = '[role="menuitem"], [role="menu"]'

export const isItemEnabled = (el: HTMLElement): boolean => el.getAttribute('aria-disabled') !== 'true'

/** イベントの対象の項目。サブメニューの面（項目の間の余白）なら null */
export function itemFromTarget(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null
  const hit = target.closest<HTMLElement>(ITEM_OR_MENU)
  return hit?.getAttribute('role') === 'menuitem' ? hit : null
}

/** 項目が直接属するメニュー（最上位のメニューか、サブメニュー） */
export function menuOf(item: HTMLElement): HTMLElement | null {
  return item.parentElement?.closest<HTMLElement>('[role="menu"]') ?? null
}

/** メニューの直接の項目（入れ子のサブメニューの中は含めない） */
export function itemsOf(menu: HTMLElement | null): HTMLElement[] {
  if (!menu) return []
  return [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')].filter((el) => menuOf(el) === menu)
}

/** 同じ階層の項目 */
export function siblingsOf(item: HTMLElement): HTMLElement[] {
  return itemsOf(menuOf(item))
}

/** サブメニューの中の項目なら、その親の項目 */
export function ownerOf(item: HTMLElement, root: HTMLElement | null): HTMLElement | null {
  const menu = menuOf(item)
  if (!menu || menu === root) return null
  return menu.parentElement?.closest<HTMLElement>('[role="menuitem"]') ?? null
}

/** 項目のサブメニューの面（無ければ null） */
export function submenuOf(item: HTMLElement): HTMLElement | null {
  return item.querySelector<HTMLElement>(':scope > [data-part="submenu"]')
}

export const hasSubmenu = (item: HTMLElement): boolean => submenuOf(item) !== null
export const isSubmenuOpen = (item: HTMLElement): boolean => isPopoverOpen(submenuOf(item))

/** 要素の中のサブメニューを、内側から順にすべて閉じる */
export function hideSubmenusIn(el: HTMLElement | null): void {
  if (!el) return
  const subs = [...el.querySelectorAll<HTMLElement>('[data-part="submenu"]')].reverse()
  for (const sub of subs) hidePopoverSafely(sub)
}

/** 項目のサブメニューを閉じる（入れ子も） */
export function hideSubmenu(item: HTMLElement): void {
  const sub = submenuOf(item)
  hideSubmenusIn(sub)
  hidePopoverSafely(sub)
}

/** 項目のサブメニューを開く（同じ階層のほかのサブメニューは閉じる。フォーカスは移さない） */
export function showSubmenu(item: HTMLElement): void {
  if (!isItemEnabled(item)) return
  for (const other of siblingsOf(item)) if (other !== item) hideSubmenu(other)
  showPopoverSafely(submenuOf(item))
}

/** 先頭文字検索に使う、項目の文字（prefix・サブメニューの中を除く） */
export function itemText(item: HTMLElement): string {
  const label = item.querySelector(':scope > [data-part="label"]')
  return (label?.textContent ?? '').replace(/\s+/g, ' ').trim()
}
