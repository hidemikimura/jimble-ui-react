// title: ヘッダーとフッター
import { Badge, Button, Card, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Card
      header={
        <Stack direction="horizontal" justify="between" align="center">
          <strong>プロフィール</strong>
          <Badge variant="success">有効</Badge>
        </Stack>
      }
      footer={
        <Stack direction="horizontal" gap={2} justify="end">
          <Button>キャンセル</Button>
          <Button variant="primary">保存</Button>
        </Stack>
      }
    >
      <p style={{ margin: 0 }}>最終ログイン: 2026-09-29 10:24</p>
    </Card>
  )
}
