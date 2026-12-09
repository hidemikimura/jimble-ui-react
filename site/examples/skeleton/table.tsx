// title: 表の行の形と、四角の面
import type { CSSProperties } from 'react'
import { Grid, Skeleton, Stack } from '@hidemikimura/jimble-ui-react'

const rowHeight = { '--jimble-skeleton-height': '1.5rem' } as CSSProperties

export default function Example() {
  return (
    <Stack gap={4}>
      <Stack gap={3}>
        <Skeleton style={rowHeight} />
        <Skeleton style={rowHeight} />
        <Skeleton style={rowHeight} />
      </Stack>
      <Grid minColumnWidth="10rem" gap={3}>
        <Skeleton variant="rect" />
        <Skeleton variant="rect" />
        <Skeleton variant="rect" />
      </Grid>
    </Stack>
  )
}
