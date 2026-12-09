import { Children, Fragment, isValidElement, type ReactNode } from 'react'
import { Option } from '../select/Option'
import type { ComboboxItem } from './combobox-types'

export interface ComboboxOptionProps {
  /** 送信される値。省略すると表示している文字が値になる */
  value?: string
  /** 表示する文字（文字列として扱う。要素を入れても、中の文字だけが使われる） */
  children?: ReactNode
  /** 絞り込みで一致させる、読みなどの追加の語。空白・カンマ区切り（例: `とうきょう tokyo`） */
  keywords?: string
  /** 候補のグループ名。同じ名前の候補が見出し付きでまとまる */
  group?: string
  /** 選べない候補。矢印キーでも飛ばす */
  disabled?: boolean
}

/**
 * コンボボックスの選択肢（元の `jimble-option` の keywords / group 付き）。`Combobox` の直接の子
 * （Fragment・配列は可）として書く。これ自体は何も描画しない「データ」で、候補は Combobox が描く
 * （元も `<slot hidden>` でデータとして読み、Shadow 内に写して描画していた）。
 */
export function ComboboxOption(_props: ComboboxOptionProps): null {
  return null
}

/** ReactNode の中の文字をつなげる（元の textContent に相当） */
function textOf(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (isValidElement(node)) return textOf((node.props as { children?: ReactNode }).children)
  return ''
}

/**
 * children から選択肢を集める。`ComboboxOption` と、Select の `Option`（value / disabled / 文字）を受け付ける。
 * Fragment・配列は展開する。
 */
export function collectItems(children: ReactNode): ComboboxItem[] {
  const found: ComboboxItem[] = []
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return
    const props = child.props as ComboboxOptionProps
    if (child.type === Fragment) {
      found.push(...collectItems(props.children))
      return
    }
    if (child.type !== ComboboxOption && child.type !== Option) return
    const label = textOf(props.children).trim()
    found.push({
      value: props.value !== undefined ? String(props.value) : label,
      label,
      keywords: props.keywords,
      disabled: props.disabled || undefined,
      group: props.group || undefined,
    })
  })
  return found
}
