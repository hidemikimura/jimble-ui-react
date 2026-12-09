// Combobox の props の型（公開 API）。
import type { ComponentPropsWithRef, ReactNode } from 'react'
import type { TextControlSize } from '../input/text-control'
import type { ComboboxCreator, ComboboxFilter, ComboboxItem, ComboboxLoader, ComboboxMatch } from './combobox-types'

export type ComboboxSize = TextControlSize
export type ComboboxPart =
  | 'base'
  | 'chips'
  | 'chip'
  | 'chipRemove'
  | 'chipMove'
  | 'input'
  | 'clear'
  | 'toggle'
  | 'popup'
  | 'listbox'
  | 'group'
  | 'groupLabel'
  | 'option'
  | 'empty'

type NativeInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'size' | 'type' | 'children' | 'prefix' | 'name' | 'form' | 'multiple'
>

interface ComboboxCommonProps extends NativeInputProps {
  /** 送信するときの名前。選ばれた値ごとに hidden input を出す（未選択なら送信されない） */
  name?: string
  /** 属するフォームの id（ネイティブの form 属性） */
  form?: string
  /** 必須。未選択だと送信できない（Field の中では Field の required も効く） */
  required?: boolean
  /** エラー表示にする（Field の中では自動） */
  invalid?: boolean
  /** 高さ 32 / 36 / 40px。既定は md */
  size?: ComboboxSize
  /** 選択を解除するボタンを出す */
  clearable?: boolean
  /** 一覧にない文字を項目として追加できる */
  creatable?: boolean
  /** 一致のさせ方。`contains`（含む・既定）または `starts-with`（前方一致） */
  match?: ComboboxMatch
  /** グループ名も絞り込みの対象にする。既定はしない */
  searchGroup?: boolean
  /** 候補を開いているか（制御） */
  open?: boolean
  /** 最初に開いているか（非制御） */
  defaultOpen?: boolean
  /** 候補の開閉が変わったとき */
  onOpenChange?: (open: boolean) => void
  /** `load` を呼ぶまでの待ち時間（ミリ秒）。既定 250 */
  loadDelay?: number
  /** `load` を呼ぶ最小の文字数。既定 0（開いただけで呼ぶ） */
  loadMinLength?: number
  /** 選べる数の上限（複数選択）。上限に達すると、ほかの候補は選べなくなる */
  maxItems?: number
  /** 選んだ項目（チップ）を並べ替えられる。Alt+左右の矢印キー、ドラッグ、前へ/後ろへボタン */
  reorderable?: boolean
  /** children の代わり（または追加）の項目。`load` を使うとき、選択済みの項目の表示にも使う */
  items?: readonly ComboboxItem[]
  /** 独自の絞り込み。指定すると `match` と `keywords` は使われない */
  filter?: ComboboxFilter
  /** 入力した文字から候補を取得する関数。指定すると絞り込みは行わず、返した項目をそのまま表示する */
  load?: ComboboxLoader
  /** 追加する項目の作り方。未指定なら、入力した文字が値と表示になる */
  create?: ComboboxCreator
  /** 入力で検索語が変わったとき（元の jimble-search。値は変わっていない） */
  onSearch?: (query: string) => void
  /** 一覧にない項目を追加したとき（元の jimble-create） */
  onCreate?: (item: ComboboxItem) => void
  /** `load` が失敗したとき（元の jimble-load-error） */
  onLoadError?: (error: unknown) => void
  /** チップを並べ替えたとき（元の jimble-reorder）。新しい順の値 */
  onReorder?: (values: string[]) => void
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<ComboboxPart, string>>
  /** 選択肢（ComboboxOption、または Select の Option）。直接の子（Fragment・配列は可）だけを扱う */
  children?: ReactNode
}

interface ComboboxSingleProps {
  /** 単一選択（既定） */
  multiple?: false
  /** 選ばれている値（制御）。未選択は空文字 */
  value?: string
  /** 最初に選ばれている値（非制御）。フォームの reset でもこの値に戻る */
  defaultValue?: string
  /** 選択が変わったとき（文字の入力では呼ばれない） */
  onValueChange?: (value: string) => void
}
interface ComboboxMultipleProps {
  /** 複数選択。選択中はチップで表示し、同じ `name` で複数の値を送信する */
  multiple: true
  /** 選ばれている値の配列（制御） */
  value?: readonly string[]
  /** 最初に選ばれている値の配列（非制御）。フォームの reset でもこの値に戻る */
  defaultValue?: readonly string[]
  /** 選択が変わったとき（新しい配列） */
  onValueChange?: (value: string[]) => void
}

export type ComboboxProps = ComboboxCommonProps & (ComboboxSingleProps | ComboboxMultipleProps)
