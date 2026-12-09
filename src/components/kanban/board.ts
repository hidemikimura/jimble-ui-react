// カンバンの並び（列の値 → カードの並び）を、移動の情報から作り直す純粋な関数（公開 API）。

/** onCardMove に渡す移動の情報（元の jimble-card-move の detail） */
export interface KanbanCardMove {
  /** 動かすカードの value */
  value: string
  /** 元の列の value */
  from: string
  /** 移動先の列の value */
  to: string
  /** 移動先の列の中の位置（動かすカードを除いた並びでの位置。0 始まり） */
  index: number
}

/** 並びの状態。列の value をキー、カード（またはカードのデータ）の並びを値にする */
export type KanbanBoard<T = string> = Record<string, readonly T[]>

/**
 * 移動を適用した、新しい並びを返す（元の並びは変えない）。
 * `keyOf` でカードのデータから value を取り出す（既定は文字列そのもの）。
 *
 * ```ts
 * onCardMove={(move) => setBoard((b) => moveCard(b, move))}
 * ```
 */
export function moveCard<T>(
  board: KanbanBoard<T>,
  move: Pick<KanbanCardMove, 'value' | 'to' | 'index'>,
  keyOf: (item: T) => string = (item) => String(item),
): Record<string, T[]> {
  const entries = Object.entries(board)
  const item = entries.flatMap(([, cards]) => cards).find((c) => keyOf(c) === move.value)
  if (item === undefined || !(move.to in board)) {
    return Object.fromEntries(entries.map(([k, cards]) => [k, [...cards]]))
  }
  const without = entries.map(([k, cards]) => [k, cards.filter((c) => keyOf(c) !== move.value)] as const)
  return Object.fromEntries(
    without.map(([k, cards]) => {
      if (k !== move.to) return [k, cards]
      const at = Math.min(Math.max(move.index, 0), cards.length)
      return [k, [...cards.slice(0, at), item, ...cards.slice(at)]]
    }),
  )
}
