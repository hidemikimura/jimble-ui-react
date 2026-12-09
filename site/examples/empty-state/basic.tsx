// title: まだ何もない一覧（最初の 1 件を作る操作つき）
import { Button, Card, EmptyState, Icon } from '@hidemikimura/jimble-ui-react'
import { inbox, plus } from '@hidemikimura/jimble-ui-react/icons'

export default function Example() {
  return (
    <Card>
      <EmptyState
        heading="注文はまだありません"
        description="注文を受け付けると、ここに一覧で表示されます。"
        icon={<Icon icon={inbox} size="lg" />}
        actions={
          <>
            <Button variant="primary" prefix={<Icon icon={plus} />}>
              注文を登録
            </Button>
            <Button>CSV から取り込む</Button>
          </>
        }
      />
    </Card>
  )
}
