import { useCallback, useMemo, useRef } from 'react'
import { useControllableState } from '../../internal/use-controllable'

export type SelectAllState = 'all' | 'some' | 'none'

interface UseTableSelectionOptions<T> {
  rows: readonly T[]
  keyOf: (row: T, index: number) => string
  selectedKeys: string[] | undefined
  defaultSelectedKeys: string[]
  onSelectionChange?: (keys: string[], rows: T[]) => void
}

const EMPTY: string[] = []

/**
 * 行の選択（キーで覚えるので、仮想スクロールで描いていない行も選べる）。
 * Shift を押しながらの操作は、前に操作した行からの範囲を同じ状態にする（データの並びで選ぶ）。
 */
export function useTableSelection<T>({
  rows,
  keyOf,
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
}: UseTableSelectionOptions<T>) {
  const keys = useMemo(() => rows.map((row, i) => keyOf(row, i)), [rows, keyOf])
  const [selected, setSelected] = useControllableState<string[]>(selectedKeys, defaultSelectedKeys ?? EMPTY, (next) => {
    const set = new Set(next)
    onSelectionChange?.(next, rows.filter((_, i) => set.has(keys[i]!)))
  })
  const selectedSet = useMemo(() => new Set(selected), [selected])
  const anchor = useRef<string | undefined>(undefined)

  /** 新しい集合を、データの並び（データに無いキーは後ろ）で確定する */
  const commit = useCallback(
    (next: Set<string>) => {
      const inData = keys.filter((k) => next.has(k))
      const known = new Set(keys)
      const outside = [...next].filter((k) => !known.has(k))
      setSelected([...inData, ...outside])
    },
    [keys, setSelected],
  )

  const toggleRow = useCallback(
    (key: string, checked: boolean, range: boolean) => {
      let targets = [key]
      const from = anchor.current === undefined ? -1 : keys.indexOf(anchor.current)
      if (range && from >= 0) {
        const to = keys.indexOf(key)
        const [a, b] = from < to ? [from, to] : [to, from]
        targets = keys.slice(a, b + 1)
      }
      anchor.current = key
      const next = new Set(selected)
      for (const k of targets) {
        if (checked) next.add(k)
        else next.delete(k)
      }
      commit(next)
    },
    [keys, selected, commit],
  )

  const toggleAll = useCallback(
    (checked: boolean) => {
      const next = new Set(selected)
      for (const k of keys) {
        if (checked) next.add(k)
        else next.delete(k)
      }
      commit(next)
    },
    [keys, selected, commit],
  )

  const count = keys.reduce((n, k) => (selectedSet.has(k) ? n + 1 : n), 0)
  const allState: SelectAllState = count === 0 ? 'none' : count === keys.length ? 'all' : 'some'

  return { keys, isSelected: (key: string) => selectedSet.has(key), allState, toggleRow, toggleAll }
}
