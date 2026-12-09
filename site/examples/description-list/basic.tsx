// title: 基本（広い画面では 2 列、狭い画面では縦）
import { Badge, Card, DescriptionItem, DescriptionList } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Card>
      <DescriptionList>
        <DescriptionItem label="氏名">山田 太郎</DescriptionItem>
        <DescriptionItem label={<span>メールアドレス</span>}>
          <a href="mailto:taro@example.com">taro@example.com</a>
        </DescriptionItem>
        <DescriptionItem label="ステータス">
          <Badge variant="success">有効</Badge>
        </DescriptionItem>
        <DescriptionItem label="登録日">2026-09-29</DescriptionItem>
      </DescriptionList>
    </Card>
  )
}
