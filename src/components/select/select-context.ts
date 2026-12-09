import { createContext, useContext } from 'react'

/** Select が子の Option へ渡す情報（公開 API ではない） */
export interface SelectContextValue {
  /** 選ばれている値（未選択は空文字） */
  value: string
  /** ロービング tabindex の対象（tabIndex=0 にする選択肢の値） */
  activeValue: string | undefined
  /** 選択肢に足すクラス（classNames.option） */
  optionClassName: string | undefined
}

export const SelectContext = createContext<SelectContextValue | null>(null)

export function useSelectContext(): SelectContextValue | null {
  return useContext(SelectContext)
}
