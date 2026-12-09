// title: バリアント
import { Badge, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={2} wrap>
      <Badge>下書き</Badge>
      <Badge variant="primary">公開中</Badge>
      <Badge variant="success">完了</Badge>
      <Badge variant="warning">保留</Badge>
      <Badge variant="danger">失敗</Badge>
      <Badge variant="info">情報</Badge>
    </Stack>
  )
}
