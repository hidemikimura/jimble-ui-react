// title: 動かしたときに保存する（キャンセルで元に戻す）
import { useState } from 'react'
import { Kanban, KanbanCard, KanbanColumn, Stack, moveCard, type KanbanBoard } from '@hidemikimura/jimble-ui-react'

const NAMES: Record<string, string> = {
  c1: '株式会社アルファ',
  c2: 'ベータ商事',
  c3: 'ガンマ工業',
  c4: 'デルタ物産',
}

const COLUMNS = [
  { value: 'lead', heading: '見込み' },
  { value: 'proposal', heading: '提案' },
  { value: 'won', heading: '受注（動かせません）' },
]

const LOCKED = new Set(['c4'])

export default function Example() {
  const [board, setBoard] = useState<KanbanBoard>({ lead: ['c1', 'c2'], proposal: ['c3'], won: ['c4'] })
  const [log, setLog] = useState('カードを動かしてみてください')

  return (
    <Stack gap={4}>
      <Kanban
        label="案件"
        onCardMove={(move) => {
          const { value, from, to, index } = move
          // 「受注」への移動は、サーバーが断ったことにする（キャンセルすると、カードは動かない）
          if (to === 'won') {
            move.preventDefault()
            setLog(`${value}: 受注へは動かせません`)
            return
          }
          const next = moveCard(board, move)
          setBoard(next)
          setLog(`${value}: ${from} → ${to}（${index + 1} 番目）。並び: ${JSON.stringify(next)}`)
        }}
      >
        {COLUMNS.map((column) => (
          <KanbanColumn key={column.value} value={column.value} heading={column.heading}>
            {board[column.value]?.map((id) => (
              <KanbanCard key={id} value={id} locked={LOCKED.has(id)}>
                {NAMES[id]}
              </KanbanCard>
            ))}
          </KanbanColumn>
        ))}
      </Kanban>
      <output aria-live="polite">{log}</output>
    </Stack>
  )
}
