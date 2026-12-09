// title: 検索の結果がない（条件を変える案内）
import { Button, Card, EmptyState, Icon } from '@hidemikimura/jimble-ui-react'
import { magnifyingGlass } from '@hidemikimura/jimble-ui-react/icons'

export default function Example() {
  return (
    <Card>
      <EmptyState
        heading="「ステンレス」に当てはまる商品はありません"
        level={3}
        icon={<Icon icon={magnifyingGlass} size="lg" />}
        description={<span>言葉を短くするか、絞り込みの条件を外してください。</span>}
        actions={<Button>条件をすべて外す</Button>}
      />
    </Card>
  )
}
