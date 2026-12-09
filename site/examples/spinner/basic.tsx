// title: 基本（サイズと色）
import { Spinner, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={3} align="center" wrap>
      <Spinner size="sm" />
      <Spinner />
      <Spinner size="lg" />
      <Spinner variant="primary" size="lg" label="データを取得しています" />
    </Stack>
  )
}
