// title: バリアント
import { Button, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={2} wrap>
      <Button variant="primary">保存</Button>
      <Button>キャンセル</Button>
      <Button variant="danger">削除</Button>
      <Button variant="ghost">詳細</Button>
    </Stack>
  )
}
