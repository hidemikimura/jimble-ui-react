// Combobox の小さな道具。公開 API ではない。
import { useCallback, useRef } from 'react'

/** value / defaultValue を配列にそろえる（単一選択では 0〜1 個） */
export function toList(value: string | readonly string[] | undefined, multiple: boolean): string[] | undefined {
  if (value === undefined) return undefined
  const list = typeof value === 'string' ? (value ? [value] : []) : [...new Set(value.map(String))]
  return multiple ? list : list.slice(0, 1)
}

export const sameList = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((v, i) => v === b[i])

/** anchor-name に使える識別子にする（useId の記号を落とす） */
export const toAnchorName = (id: string): string => `--jb-combobox-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`

export function isPopoverOpen(el: HTMLElement): boolean {
  try {
    return el.matches(':popover-open')
  } catch {
    return false
  }
}

/** key → 一意な id（値は任意の文字列なので、そのまま id にしない） */
export function useIdMap(prefix: string): (key: string) => string {
  const map = useRef(new Map<string, string>())
  return useCallback(
    (key: string) => {
      let id = map.current.get(key)
      if (!id) {
        id = `${prefix}-${map.current.size}`
        map.current.set(key, id)
      }
      return id
    },
    [prefix],
  )
}
