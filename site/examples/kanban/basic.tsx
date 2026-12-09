// title: 基本（タスクボード）
import { useState } from 'react'
import {
  Badge,
  Kanban,
  KanbanCard,
  KanbanColumn,
  Stack,
  moveCard,
  type BadgeVariant,
  type KanbanBoard,
} from '@hidemikimura/jimble-ui-react'

interface Task {
  title: string
  meta: string
  badge?: { label: string; variant: BadgeVariant }
}

const TASKS: Record<string, Task> = {
  t1: { title: '請求書の送付', meta: '山田 太郎 ・ 10/12', badge: { label: '急ぎ', variant: 'warning' } },
  t2: { title: '在庫の棚卸し', meta: '佐藤 花子 ・ 10/20' },
  t3: { title: 'クーポンの設定', meta: '鈴木 一郎 ・ 10/25' },
  t4: { title: '配送業者の見直し', meta: '高橋 健 ・ 10/15', badge: { label: '確認待ち', variant: 'info' } },
  t5: { title: '月次レポートの作成', meta: '田中 美咲 ・ 9/30', badge: { label: '完了', variant: 'success' } },
}

const COLUMNS = [
  { value: 'todo', heading: '未着手' },
  { value: 'doing', heading: '進行中' },
  { value: 'review', heading: '確認中' },
  { value: 'done', heading: '完了' },
]

export default function Example() {
  // 並びはアプリが持つ。onCardMove で更新すると、カードが動く
  const [board, setBoard] = useState<KanbanBoard>({
    todo: ['t1', 't2', 't3'],
    doing: ['t4'],
    review: [],
    done: ['t5'],
  })
  return (
    <Kanban label="タスク" onCardMove={(move) => setBoard((b) => moveCard(b, move))}>
      {COLUMNS.map((column) => (
        <KanbanColumn key={column.value} value={column.value} heading={column.heading}>
          {board[column.value]?.map((id) => {
            const task = TASKS[id]
            if (!task) return null
            return (
              <KanbanCard key={id} value={id} label={task.title}>
                <Stack gap={2}>
                  <strong>{task.title}</strong>
                  <small>{task.meta}</small>
                  {task.badge ? (
                    <div>
                      <Badge variant={task.badge.variant}>{task.badge.label}</Badge>
                    </div>
                  ) : null}
                </Stack>
              </KanbanCard>
            )
          })}
        </KanbanColumn>
      ))}
    </Kanban>
  )
}
