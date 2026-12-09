import { Button } from '../../src'
import { Badge } from '../../src'
import { Card } from '../../src'

export const title = 'Card'

const ROW_BETWEEN = { justifyContent: 'space-between' } as const
const ROW_END = { justifyContent: 'flex-end' } as const

export default function CardDemo() {
  return (
    <div className="pg-stack">
      <Card>
        <p style={{ margin: 0 }}>
          注文の合計金額は <strong>¥12,800</strong> です。
        </p>
      </Card>
      <Card
        header={
          <div className="pg-row" style={ROW_BETWEEN}>
            <strong>プロフィール</strong>
            <Badge variant="success">有効</Badge>
          </div>
        }
        footer={
          <div className="pg-row" style={ROW_END}>
            <Button>キャンセル</Button>
            <Button variant="primary">保存</Button>
          </div>
        }
      >
        <p style={{ margin: 0 }}>最終ログイン: 2026-09-29 10:24</p>
      </Card>
      <div style={{ height: 280, overflow: 'auto' }}>
        <Card
          stickyFooter
          header={<h2 style={{ margin: 0, fontSize: '1rem' }}>プランの編集</h2>}
          footer={
            <div className="pg-row" style={ROW_END}>
              <Button>キャンセル</Button>
              <Button variant="primary">保存</Button>
            </div>
          }
        >
          <div style={{ height: 520 }}>
            <p style={{ margin: 0 }}>
              長いフォームの本文。スクロールしても、保存・取り消しのボタンは下に見えたままです。
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
