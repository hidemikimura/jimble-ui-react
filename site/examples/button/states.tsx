// title: 無効と処理中
import { Button, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={2} wrap>
      <Button variant="primary" disabled>
        無効
      </Button>
      <Button variant="primary" loading>
        保存中
      </Button>
      <Button disabled>無効</Button>
      <Button loading>読み込み中</Button>
    </Stack>
  )
}
