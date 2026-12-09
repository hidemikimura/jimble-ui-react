// title: 下部を固定するフッター
import { Button, Card, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <div style={{ height: 280, overflow: 'auto' }}>
      <Card
        stickyFooter
        header={<h2 style={{ margin: 0, fontSize: '1rem' }}>プランの編集</h2>}
        footer={
          <Stack direction="horizontal" gap={2} justify="end">
            <Button>キャンセル</Button>
            <Button variant="primary">保存</Button>
          </Stack>
        }
      >
        <div style={{ height: 520 }}>
          <p style={{ margin: 0 }}>
            長いフォームの本文。スクロールしても、保存・取り消しのボタンは下に見えたままです。
          </p>
        </div>
      </Card>
    </div>
  )
}
