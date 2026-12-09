import { isValidElement, type ReactNode } from 'react'

/**
 * ReactNode から、表示される文字だけを取り出す（空白は 1 つにまとめ、前後を削る）。
 * 元の `textContent` の代わり。×のボタンの名前と、`value` が無いときの値に使う。
 */
export function textOf(node: ReactNode): string {
  return collect(node).replace(/\s+/g, ' ').trim()
}

function collect(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number' || typeof node === 'bigint') return String(node)
  if (Array.isArray(node)) return node.map(collect).join('')
  if (isValidElement<{ children?: ReactNode }>(node)) return collect(node.props.children)
  return ''
}
