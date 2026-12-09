// title: 割合を示す・終わりの分からない処理（不確定）
import { Progress, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={5}>
      <Progress label="CSV の取り込み" value={45} showValue />
      <Progress label="設定の完了" value={3} max={5} showValue variant="success" />
      <Progress label="集計を準備しています" />
    </Stack>
  )
}
