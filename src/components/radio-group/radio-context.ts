import { createContext, useContext, type FocusEvent, type FormEvent } from 'react'

export type RadioSize = 'sm' | 'md' | 'lg'

/** RadioGroup が子の Radio へ渡す情報（公開 API ではない） */
export interface RadioGroupContextValue {
  /** 送信名（全ラジオで共通） */
  name: string
  /** 現在の値（未選択は空文字） */
  value: string
  /** 制御モードか。制御なら input に checked、非制御なら defaultChecked を渡す */
  controlled: boolean
  /** 非制御のときの初期値（フォームの reset の戻り先） */
  defaultValue: string
  disabled: boolean
  required: boolean
  size: RadioSize
  segmented: boolean
  /** ラジオが選ばれた */
  select(value: string): void
  /** ラジオからフォーカスが外れた（グループの外へ出たときだけ「触れた」にする） */
  onRadioBlur(event: FocusEvent<HTMLInputElement>): void
  /** ラジオで invalid が起きた（送信を試みた） */
  onRadioInvalid(event: FormEvent<HTMLInputElement>): void
}

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null)

export function useRadioGroupContext(): RadioGroupContextValue | null {
  return useContext(RadioGroupContext)
}
