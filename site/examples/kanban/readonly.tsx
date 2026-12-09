// title: 閲覧だけ（readonly）と、動かせないカード（locked）
import { useState } from 'react'
import { Kanban, KanbanCard, KanbanColumn, Stack, moveCard, type KanbanBoard } from '@hidemikimura/jimble-ui-react'

const DRAFTS: Record<string, { label: string; locked?: boolean }> = {
  approved: { label: '承認済み（固定）', locked: true },
  draft: { label: '下書き' },
}

export default function Example() {
  const [board, setBoard] = useState<KanbanBoard>({ a: ['approved', 'draft'], b: [] })
  const cardsOf = (column: string) =>
    board[column]?.map((id) => {
      const draft = DRAFTS[id]
      if (!draft) return null
      return (
        <KanbanCard key={id} value={id} locked={draft.locked}>
          {draft.label}
        </KanbanCard>
      )
    })

  return (
    <Stack gap={4}>
      {/* readonly なら、並びは変わらないので onCardMove は要らない */}
      <Kanban label="閲覧用" readonly>
        <KanbanColumn value="a" heading="未対応">
          <KanbanCard value="1204">お問い合わせ #1204</KanbanCard>
          <KanbanCard value="1205">お問い合わせ #1205</KanbanCard>
        </KanbanColumn>
        <KanbanColumn value="b" heading="対応済み">
          <KanbanCard value="1198">お問い合わせ #1198</KanbanCard>
        </KanbanColumn>
      </Kanban>
      <Kanban label="一部固定" onCardMove={(move) => setBoard((b) => moveCard(b, move))}>
        <KanbanColumn value="a" heading="準備中">
          {cardsOf('a')}
        </KanbanColumn>
        <KanbanColumn value="b" heading="公開中">
          {cardsOf('b')}
        </KanbanColumn>
      </Kanban>
    </Stack>
  )
}
