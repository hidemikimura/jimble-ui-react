import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from 'react'
import { warn } from '../../internal/env'

/** 選んだときの情報。`preventDefault()` すると閉じない・移動しない（元の jimble-select のキャンセル） */
export interface CommandSelectDetails {
  item: CommandItem
  preventDefault(): void
  readonly defaultPrevented: boolean
}

/** コマンド 1 つ（`CommandPalette` の候補） */
export interface CommandItem {
  /** 選んだときに `onSelect` に渡る値 */
  value: string
  /** 表示する名前（絞り込みにも使う） */
  label: string
  /** 絞り込みで一致させる追加の語（読みなど。空白・カンマ区切り） */
  keywords?: string
  /** グループ名。同じ名前のコマンドが見出し付きでまとまる */
  group?: string
  /** 名前の前のアイコン（`<Icon icon={…} />` など） */
  icon?: ReactNode
  /** 右に表示するショートカット（表示だけ。例 `⌘N`） */
  shortcut?: string
  /** 選んだら、閉じたあとにこのページへ移動する */
  href?: string
  /** 選べない */
  disabled?: boolean
  /** このコマンドを選んだとき（パレットの `onSelect` より先に呼ぶ） */
  onSelect?: (value: string, details: CommandSelectDetails) => void
}

export interface CommandProps extends Omit<CommandItem, 'label' | 'value'> {
  /** 値（無ければ名前） */
  value?: string
  /** 名前。省略すると children の文字 */
  label?: string
  /** 名前（文字） */
  children?: ReactNode
}

interface Entry {
  marker: HTMLElement
  item: CommandItem
}

export interface CommandRegistry {
  set(id: string, entry: Entry): void
  remove(id: string): void
}

export const CommandRegistryContext = createContext<CommandRegistry | null>(null)

/** ReactNode の中の文字をつなぐ（名前に使う） */
export function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => {
      if (typeof child === 'string' || typeof child === 'number') return String(child)
      if (isValidElement<{ children?: ReactNode }>(child)) return textOf(child.props.children)
      return ''
    })
    .join('')
}

/** 登録された項目を、文書の中の順（書いた順）に並べる */
export function orderEntries(entries: Iterable<Entry>): CommandItem[] {
  return [...entries]
    .sort((a, b) => (a.marker.compareDocumentPosition(b.marker) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
    .map((e) => e.item)
}

/**
 * コマンドパレットのコマンド 1 つ。`CommandPalette` の子として書く（画面には出ない。パレットが描く）。
 * 名前は `label`、無ければ中身の文字。
 */
export function Command(props: CommandProps) {
  const { value, label, children, ...item } = props
  const registry = useContext(CommandRegistryContext)
  const id = useId()
  const marker = useRef<HTMLSpanElement>(null)
  const name = (label ?? textOf(children)).trim()

  useLayoutEffect(() => {
    if (!registry) {
      warn('Command', 'CommandPalette の中に置いてください。')
      return
    }
    if (!marker.current) return
    registry.set(id, { marker: marker.current, item: { ...item, value: value || name, label: name } })
    return () => registry.remove(id)
  })

  return <span ref={marker} data-command-marker="" />
}
