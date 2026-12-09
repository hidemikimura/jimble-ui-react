import { createContext, useContext } from 'react'

/** 項目が選ばれたときに渡すもの。`preventDefault()` するとメニューを閉じない */
export interface MenuSelectEvent {
  /** 選ばれた項目の value */
  readonly value: string
  /** 選ばれた項目の要素 */
  readonly item: HTMLElement
  /** preventDefault() が呼ばれたか */
  readonly defaultPrevented: boolean
  /** メニューを開いたままにする */
  preventDefault(): void
}

export type MenuSelectHandler = (value: string, event: MenuSelectEvent) => void

/** DropdownMenu が子の MenuItem へ渡す情報（公開 API ではない） */
export interface MenuContextValue {
  /** 項目の要素ごとの onSelect（項目が登録する） */
  handlers: Map<HTMLElement, MenuSelectHandler>
  /** 項目に足すクラス（classNames.item） */
  itemClassName: string | undefined
}

export const MenuContext = createContext<MenuContextValue | null>(null)

export function useMenuContext(): MenuContextValue | null {
  return useContext(MenuContext)
}
