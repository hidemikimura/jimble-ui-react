import { useState } from 'react'
import { Badge } from '../../src'
import {
  Kanban,
  KanbanCard,
  KanbanColumn,
  moveCard,
  type KanbanBoard,
  type KanbanCardMoveEvent,
} from '../../src'

export const title = 'Kanban'

interface Task {
  id: string
  title: string
  meta: string
  badge?: { text: string; variant: 'warning' | 'info' | 'success' }
}

const HEADINGS: Record<string, string> = { todo: '未着手', doing: '進行中', review: '確認中', done: '完了' }
const TASKS: KanbanBoard<Task> = {
  todo: [
    { id: 't1', title: '請求書の送付', meta: '山田 太郎 ・ 10/12', badge: { text: '急ぎ', variant: 'warning' } },
    { id: 't2', title: '在庫の棚卸し', meta: '佐藤 花子 ・ 10/20' },
    { id: 't3', title: 'クーポンの設定', meta: '鈴木 一郎 ・ 10/25' },
  ],
  doing: [
    { id: 't4', title: '配送業者の見直し', meta: '高橋 健 ・ 10/15', badge: { text: '確認待ち', variant: 'info' } },
  ],
  review: [],
  done: [{ id: 't5', title: '月次レポートの作成', meta: '田中 美咲 ・ 9/30', badge: { text: '完了', variant: 'success' } }],
}

/** 基本（タスクボード）。並びは利用者が持ち、onCardMove で moveCard() を使って更新する */
function TaskBoard() {
  const [board, setBoard] = useState(TASKS)
  return (
    <Kanban label="タスク" onCardMove={(move) => setBoard((b) => moveCard(b, move, (t) => t.id))}>
      {Object.entries(board).map(([column, tasks]) => (
        <KanbanColumn key={column} value={column} heading={HEADINGS[column]}>
          {tasks.map((task) => (
            <KanbanCard key={task.id} value={task.id} label={task.title}>
              <div style={{ display: 'grid', gap: '0.5rem' }}>
                <strong>{task.title}</strong>
                <small>{task.meta}</small>
                {task.badge ? (
                  <div>
                    <Badge variant={task.badge.variant}>{task.badge.text}</Badge>
                  </div>
                ) : null}
              </div>
            </KanbanCard>
          ))}
        </KanbanColumn>
      ))}
    </Kanban>
  )
}

const DEALS: KanbanBoard = { lead: ['株式会社アルファ', 'ベータ商事'], proposal: ['ガンマ工業'], won: ['デルタ物産'] }
const DEAL_HEADINGS: Record<string, string> = { lead: '見込み', proposal: '提案', won: '受注（動かせません）' }

/** 動かしたときに保存する（断ったら preventDefault で、動かさない） */
function SavingBoard() {
  const [board, setBoard] = useState(DEALS)
  const [log, setLog] = useState('カードを動かしてみてください')
  const handleMove = (move: KanbanCardMoveEvent) => {
    // 「受注」への移動は、サーバーが断ったことにする
    if (move.to === 'won') {
      move.preventDefault()
      setLog(`${move.value}: 受注へは動かせません`)
      return
    }
    const next = moveCard(board, move)
    setBoard(next)
    setLog(`${move.value}: ${move.from} → ${move.to}（${move.index + 1} 番目）。並び: ${JSON.stringify(next)}`)
  }
  return (
    <div className="pg-stack">
      <Kanban label="案件" onCardMove={handleMove}>
        {Object.entries(board).map(([column, deals]) => (
          <KanbanColumn key={column} value={column} heading={DEAL_HEADINGS[column]}>
            {deals.map((deal) => (
              <KanbanCard key={deal} value={deal} locked={column === 'won'}>
                {deal}
              </KanbanCard>
            ))}
          </KanbanColumn>
        ))}
      </Kanban>
      <output aria-live="polite">{log}</output>
    </div>
  )
}

/** 閲覧だけ（readonly）と、動かせないカード（locked） */
function ReadonlyBoards() {
  const [board, setBoard] = useState<KanbanBoard>({ a: ['fixed', 'draft'], b: [] })
  return (
    <div className="pg-stack">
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
        {Object.entries(board).map(([column, cards]) => (
          <KanbanColumn key={column} value={column} heading={column === 'a' ? '準備中' : '公開中'}>
            {cards.map((card) => (
              <KanbanCard key={card} value={card} locked={card === 'fixed'}>
                {card === 'fixed' ? '承認済み（固定）' : '下書き'}
              </KanbanCard>
            ))}
          </KanbanColumn>
        ))}
      </Kanban>
    </div>
  )
}

export default function KanbanDemo() {
  return (
    <div className="pg-stack">
      <TaskBoard />
      <SavingBoard />
      <ReadonlyBoards />
    </div>
  )
}
