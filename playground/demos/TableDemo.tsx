import { useMemo, useState } from 'react'
import { Button } from '../../src'
import { Table, type TableColumn, type TableSort } from '../../src'

export const title = 'Table'

interface Order {
  id: string
  customer: string
  status: string
  amount: number
}

const ORDERS: Order[] = [
  { id: '#1024', customer: '山田 太郎', status: '発送済み', amount: 12800 },
  { id: '#1023', customer: '佐藤 花子', status: '保留', amount: 3400 },
  { id: '#1022', customer: '鈴木 一郎', status: 'キャンセル', amount: 58000 },
]

const yen = (n: number) => `¥${n.toLocaleString('ja-JP')}`

const ORDER_COLUMNS: TableColumn<Order>[] = [
  { key: 'id', label: '注文番号', header: true, sortable: true },
  { key: 'customer', label: '顧客' },
  { key: 'status', label: '状態' },
  { key: 'amount', label: '金額', align: 'end', sortable: true, render: (o) => yen(o.amount) },
]

/** 並べ替えは利用者の仕事（Table は状態と通知だけ） */
function sortBy<T>(rows: readonly T[], sort: TableSort | null): T[] {
  if (!sort) return [...rows]
  const sign = sort.direction === 'ascending' ? 1 : -1
  const key = sort.key as keyof T
  return [...rows].sort((a, b) => (a[key] > b[key] ? sign : a[key] < b[key] ? -sign : 0))
}

function BasicTable() {
  const [sort, setSort] = useState<TableSort | null>(null)
  return <Table label="注文一覧" columns={ORDER_COLUMNS} rows={sortBy(ORDERS, sort)} sort={sort} onSortChange={setSort} />
}

interface UserRow {
  id: string
  name: string
  role: string
  lastLogin: string
}
const USERS: UserRow[] = [
  { id: 'u1', name: '山田 太郎', role: '管理者', lastLogin: '2026/10/30' },
  { id: 'u2', name: '佐藤 花子', role: '編集者', lastLogin: '2026/10/28' },
  { id: 'u3', name: '鈴木 一郎', role: '閲覧者', lastLogin: '2026/09/12' },
  { id: 'u4', name: '高橋 美咲', role: '編集者', lastLogin: '2026/10/01' },
]
const USER_COLUMNS: TableColumn<UserRow>[] = [
  { key: 'name', label: '氏名', header: true },
  { key: 'role', label: '権限' },
  { key: 'lastLogin', label: '最終ログイン' },
]

function SelectableTable() {
  const [users, setUsers] = useState(USERS)
  const [selected, setSelected] = useState<string[]>([])
  const remove = () => {
    setUsers((prev) => prev.filter((u) => !selected.includes(u.id)))
    setSelected([])
  }
  return (
    <div className="pg-stack">
      <div className="pg-row">
        <span aria-live="polite">{selected.length} 件を選択中</span>
        <Button size="sm" variant="danger" disabled={selected.length === 0} onClick={remove}>
          選んだ行を削除
        </Button>
      </div>
      <Table
        label="ユーザー"
        columns={USER_COLUMNS}
        rows={users}
        selectable
        selectedKeys={selected}
        onSelectionChange={(keys) => setSelected(keys)}
      />
    </div>
  )
}

const MANY_ORDERS: Order[] = Array.from({ length: 14 }, (_, i) => ({
  id: `#${1000 + i}`,
  customer: `顧客 ${'あぃいぅう'[i % 5]}`,
  status: '',
  amount: 1234 * (i + 1),
}))

function StickyTable() {
  return (
    <Table
      label="注文（スクロール）"
      stickyHeader
      striped
      style={{ ['--jimble-table-max-height' as string]: '14rem' }}
      columns={ORDER_COLUMNS.filter((c) => c.key !== 'status')}
      rows={MANY_ORDERS}
    />
  )
}

function StatesTables() {
  return (
    <div className="pg-stack">
      <Table label="読み込み中" loading columns={USER_COLUMNS} rows={USERS.slice(0, 2)} />
      <Table
        label="予約"
        columns={USER_COLUMNS}
        rows={[]}
        empty={
          <div className="pg-stack" style={{ alignItems: 'center' }}>
            <strong>該当する予約はありません</strong>
            <span>絞り込みの条件を外すと、すべての予約が表示されます。</span>
            <Button size="sm">絞り込みを解除</Button>
          </div>
        }
      />
    </div>
  )
}

const NAMES = ['山田', '佐藤', '鈴木', '高橋', '田中', '伊藤', '渡辺', '中村']
const ALL = Array.from({ length: 10000 }, (_, i) => ({
  id: `#${10001 + i}`,
  name: `${NAMES[i % NAMES.length]} ${(i % 97) + 1}`,
  amount: ((i * 7919) % 90000) + 1000,
}))
type VirtualRow = (typeof ALL)[number]
const VIRTUAL_COLUMNS: TableColumn<VirtualRow>[] = [
  { key: 'id', label: '注文番号', header: true, width: '8rem', sortable: true },
  { key: 'name', label: '顧客', sortable: true },
  { key: 'amount', label: '金額', align: 'end', width: '8rem', sortable: true, render: (r) => yen(r.amount) },
]

function VirtualTable() {
  const [sort, setSort] = useState<TableSort | null>(null)
  const [count, setCount] = useState(0)
  const rows = useMemo(() => sortBy(ALL, sort), [sort])
  return (
    <div className="pg-stack">
      <span aria-live="polite">{count.toLocaleString('ja-JP')} 件を選択中</span>
      <Table
        label="注文（1 万件）"
        virtual
        selectable
        columns={VIRTUAL_COLUMNS}
        rows={rows}
        sort={sort}
        onSortChange={setSort}
        onSelectionChange={(keys) => setCount(keys.length)}
      />
    </div>
  )
}

export default function TableDemo() {
  return (
    <div className="pg-stack">
      <BasicTable />
      <SelectableTable />
      <StickyTable />
      <StatesTables />
      <VirtualTable />
    </div>
  )
}
