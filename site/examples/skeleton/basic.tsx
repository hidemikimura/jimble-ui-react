// title: 読み込み中のカード（包む要素に aria-busy、読み込み中は Spinner で伝える）
import type { CSSProperties } from 'react'
import { Card, Skeleton, Spinner, Stack } from '@hidemikimura/jimble-ui-react'

const nameWidth = { '--jimble-skeleton-width': '10rem' } as CSSProperties

export default function Example() {
  return (
    <Card aria-busy="true" header={<Spinner size="sm" label="プロフィールを読み込み中" />}>
      <Stack gap={4}>
        <Stack direction="horizontal" gap={3} align="center">
          <Skeleton variant="circle" />
          <Skeleton style={nameWidth} />
        </Stack>
        <Skeleton lines={3} />
      </Stack>
    </Card>
  )
}
