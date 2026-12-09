// 画面の例: ダッシュボード（元: theme-lab/src/pages/dashboard.ts）
import { Alert, Badge, Button, Card, PageHeader, Spinner, Table, type TableColumn } from '@hidemikimura/jimble-ui-react'
import { ORDERS, STATUS, yen, type Order } from '../data'
import { Link } from '../router'
import type { PageProps } from '../routes'
import { spaClick } from './sample/links'

const STATS = [
  { label: '今日の注文', value: '128', note: '前日比 +12%', variant: 'success' as const },
  { label: '売上（今月）', value: '¥4,820,000', note: '目標の 78%', variant: 'info' as const },
  { label: '未処理', value: '17', note: '対応が必要', variant: 'warning' as const },
  { label: 'キャンセル', value: '3', note: '前日比 -2', variant: 'neutral' as const },
]

const RECENT_COUNT = 5

const RECENT_COLUMNS: TableColumn<Order>[] = [
  { key: 'id', label: '注文番号', header: true, render: (o) => <Link href={`/orders/${o.id}`}>#{o.id}</Link> },
  { key: 'customer', label: '顧客' },
  {
    key: 'status',
    label: '状態',
    render: (o) => <Badge variant={STATUS[o.status].variant}>{STATUS[o.status].label}</Badge>,
  },
  { key: 'amount', label: '金額', align: 'end', render: (o) => yen(o.amount) },
]

export function Dashboard(_props: PageProps) {
  return (
    <>
      <PageHeader
        heading="ダッシュボード"
        description="今日の状況です。"
        actions={
          <>
            <Button variant="primary" href="/orders" onClick={spaClick('/orders')}>
              注文を見る
            </Button>
            <Button>レポートを出力</Button>
          </>
        }
      />

      <Alert variant="info" dismissible style={{ marginTop: '1rem' }}>
        お知らせ: メンテナンスは 23:00 から 1 時間の予定です。
      </Alert>

      <div className="grid section">
        {STATS.map((s) => (
          <Card key={s.label}>
            <div className="stat">
              <span className="muted">{s.label}</span>
              <span className="value">{s.value}</span>
              <span>
                <Badge variant={s.variant}>{s.note}</Badge>
              </span>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid-2 section">
        <Card header={<h3>最近の注文</h3>}>
          <Table label="最近の注文" columns={RECENT_COLUMNS} rows={ORDERS.slice(0, RECENT_COUNT)} />
        </Card>

        <div className="stack">
          <Alert variant="warning" title="契約の更新期限が近づいています" actions={<Button size="sm">手続きを始める</Button>}>
            期限は 2026-10-31 です。
          </Alert>
          <Alert variant="danger" title="在庫が不足しています">
            3 件の商品が、在庫 0 です。
          </Alert>
          <Alert variant="success">先週分の請求書を、すべて送信しました。</Alert>
          <Card header={<h3>進捗</h3>}>
            <div className="stack">
              <div className="row">
                <Spinner variant="primary" decorative />
                <span>在庫を同期しています…</span>
              </div>
              <span className="muted">最終同期: 2026-09-30 10:24</span>
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
