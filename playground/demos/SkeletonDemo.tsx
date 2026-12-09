import type { CSSProperties } from 'react'
import { Card, Grid, Spinner, Stack } from '../../src'
import { Skeleton } from '../../src'

export const title = 'Skeleton'

const ROW = { '--jimble-skeleton-height': '1.5rem' } as CSSProperties

export default function SkeletonDemo() {
  return (
    <div className="pg-stack">
      {/* 包む要素に aria-busy、読み込み中は Spinner で伝える */}
      <Card aria-busy="true" header={<Spinner size="sm" label="プロフィールを読み込み中" />}>
        <Stack direction="horizontal" gap={3} align="center">
          <Skeleton variant="circle" />
          <Skeleton style={{ '--jimble-skeleton-width': '10rem' } as CSSProperties} />
        </Stack>
        <Skeleton lines={3} style={{ marginTop: '1rem' }} />
      </Card>
      <Stack gap={4}>
        <Stack gap={3}>
          <Skeleton style={ROW} />
          <Skeleton style={ROW} />
          <Skeleton style={ROW} />
        </Stack>
        <Grid minColumnWidth="10rem" gap={3}>
          <Skeleton variant="rect" />
          <Skeleton variant="rect" />
          <Skeleton variant="rect" />
        </Grid>
      </Stack>
    </div>
  )
}
