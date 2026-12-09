// title: 文字と並べる（decorative）・領域の読み込み中
import { Card, Spinner, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={3}>
      <Stack direction="horizontal" gap={2} align="center">
        <Spinner size="sm" decorative />
        <span>保存しています…</span>
      </Stack>
      <Card>
        <Stack direction="horizontal" gap={2} align="center" role="status" aria-live="polite">
          <Spinner variant="primary" decorative />
          <span>売上データを読み込んでいます</span>
        </Stack>
      </Card>
    </Stack>
  )
}
