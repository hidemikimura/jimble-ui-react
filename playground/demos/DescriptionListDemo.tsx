import { Badge, Card } from '../../src'
import { DescriptionItem, DescriptionList } from '../../src'

export const title = 'DescriptionList'

function Profile({ layout }: { layout?: 'horizontal' | 'vertical' }) {
  return (
    <DescriptionList layout={layout}>
      <DescriptionItem label="氏名">山田 太郎</DescriptionItem>
      <DescriptionItem label="メールアドレス">
        <a href="mailto:taro@example.com">taro@example.com</a>
      </DescriptionItem>
      <DescriptionItem label="ステータス">
        <Badge variant="success">有効</Badge>
      </DescriptionItem>
      <DescriptionItem label="登録日">2026-09-29</DescriptionItem>
    </DescriptionList>
  )
}

export default function DescriptionListDemo() {
  return (
    <div className="pg-stack">
      {/* 基本（広い画面では 2 列、狭い画面では縦） */}
      <Card>
        <Profile />
      </Card>
      {/* 常に縦 */}
      <Card>
        <Profile layout="vertical" />
      </Card>
    </div>
  )
}
