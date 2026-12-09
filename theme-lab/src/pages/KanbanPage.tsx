// 画面の例: かんばん（元: theme-lab/src/pages/kanban.ts）。カードの並びは state で持ち、onCardMove で moveCard() を使って更新する
import { useState } from 'react'
import {
  Badge,
  Button,
  Icon,
  Kanban,
  KanbanCard,
  KanbanColumn,
  PageHeader,
  moveCard,
  toast,
  type KanbanBoard,
  type KanbanCardMoveEvent,
} from '@hidemikimura/jimble-ui-react'
import { plus } from '@hidemikimura/jimble-ui-react/icons'
import type { PageProps } from '../routes'

interface Task {
  id: string
  title: string
  owner: string
  due: string
  badge?: { label: string; variant: 'warning' | 'info' | 'success' | 'danger' }
  locked?: boolean
}

const COLUMNS: { value: string; heading: string }[] = [
  { value: 'todo', heading: '未着手' },
  { value: 'doing', heading: '進行中' },
  { value: 'review', heading: '確認中' },
  { value: 'done', heading: '完了' },
]

const TASKS: KanbanBoard<Task> = {
  todo: [
    { id: 't1', title: '請求書の送付', owner: '山田 太郎', due: '10/12', badge: { label: '急ぎ', variant: 'warning' } },
    { id: 't2', title: '在庫の棚卸し', owner: '佐藤 花子', due: '10/20' },
    { id: 't3', title: 'クーポンの設定', owner: '鈴木 一郎', due: '10/25' },
  ],
  doing: [
    { id: 't4', title: '配送業者の見直し', owner: '高橋 健', due: '10/15', badge: { label: '確認待ち', variant: 'info' } },
    { id: 't5', title: '返品ポリシーの改定', owner: '田中 美咲', due: '10/18', badge: { label: '遅れ', variant: 'danger' } },
  ],
  review: [],
  done: [
    { id: 't6', title: '月次レポートの作成', owner: '田中 美咲', due: '9/30', badge: { label: '完了', variant: 'success' } },
    { id: 't7', title: '決済の監査（固定）', owner: '伊藤 誠', due: '9/28', locked: true },
  ],
}

const taskKey = (t: Task) => t.id
const CARD_STACK_STYLE = { gap: '0.5rem' }

function TaskCard({ task }: { task: Task }) {
  return (
    <KanbanCard value={task.id} label={task.title} locked={task.locked}>
      <div className="stack" style={CARD_STACK_STYLE}>
        <strong>{task.title}</strong>
        <span className="muted">
          {task.owner} ・ {task.due}
        </span>
        {task.badge ? (
          <div>
            <Badge variant={task.badge.variant}>{task.badge.label}</Badge>
          </div>
        ) : null}
      </div>
    </KanbanCard>
  )
}

interface BoardProps {
  label: string
  board: KanbanBoard<Task>
  readonly?: boolean
  onCardMove?: (move: KanbanCardMoveEvent) => void
}

function TaskBoard({ label, board, readonly = false, onCardMove }: BoardProps) {
  return (
    <Kanban label={label} readonly={readonly} onCardMove={onCardMove}>
      {COLUMNS.map((c) => (
        <KanbanColumn
          key={c.value}
          value={c.value}
          heading={c.heading}
          actions={
            readonly ? undefined : (
              <Button size="sm" variant="ghost" iconOnly aria-label={`${c.heading}にカードを追加`}>
                <Icon icon={plus} size="sm" />
              </Button>
            )
          }
        >
          {(board[c.value] ?? []).map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </KanbanColumn>
      ))}
    </Kanban>
  )
}

/** 動かしたカードの題名（通知に出す） */
const titleOf = (board: KanbanBoard<Task>, value: string) =>
  Object.values(board)
    .flat()
    .find((t) => t.id === value)?.title ?? value

export function KanbanPage(_props: PageProps) {
  const [board, setBoard] = useState(TASKS)

  const handleMove = (move: KanbanCardMoveEvent) => {
    setBoard((prev) => moveCard(prev, move, taskKey))
    toast({ message: `「${titleOf(board, move.value)}」を動かしました（${move.to}）`, variant: 'info' })
  }

  return (
    <>
      <PageHeader
        heading="かんばん"
        description="カードをドラッグ（タッチは長押し）、または Alt + 矢印キーで動かせます。列・カード・挿入位置・移動ボタンの色を確認するページです。"
        actions={<Button variant="primary">カードを追加</Button>}
      />
      <div className="section">
        <TaskBoard label="作業" board={board} onCardMove={handleMove} />
      </div>
      <h3 className="section">閲覧専用（readonly）</h3>
      <div className="section">
        <TaskBoard label="作業（閲覧専用）" board={TASKS} readonly />
      </div>
    </>
  )
}
