import { Button, Card, Icon } from '../../src'
import { EmptyState } from '../../src'
import { inbox, magnifyingGlass, plus } from '../../src/icons'

export const title = 'EmptyState'

export default function EmptyStateDemo() {
  return (
    <div className="pg-stack">
      {/* まだ何もない一覧（最初の 1 件を作る操作つき） */}
      <Card>
        <EmptyState
          heading="注文はまだありません"
          description="注文を受け付けると、ここに一覧で表示されます。"
          icon={<Icon icon={inbox} size="lg" />}
          actions={
            <>
              <Button variant="primary" prefix={<Icon icon={plus} size="sm" />}>
                注文を登録
              </Button>
              <Button>CSV から取り込む</Button>
            </>
          }
        />
      </Card>
      {/* 検索の結果がない（条件を変える案内） */}
      <Card>
        <EmptyState
          heading="「ステンレス」に当てはまる商品はありません"
          level={3}
          icon={<Icon icon={magnifyingGlass} size="lg" />}
          description="言葉を短くするか、絞り込みの条件を外してください。"
          actions={<Button>条件をすべて外す</Button>}
        />
      </Card>
    </div>
  )
}
