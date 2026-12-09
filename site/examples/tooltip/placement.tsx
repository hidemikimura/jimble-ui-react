// title: 位置（placement）
import { Button, Stack, Tooltip } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={3} wrap style={{ padding: '2.5rem 6rem' }}>
      <Tooltip text="上（既定）">
        <Button>上</Button>
      </Tooltip>
      <Tooltip text="下" placement="bottom">
        <Button>下</Button>
      </Tooltip>
      <Tooltip text="左" placement="left">
        <Button>左</Button>
      </Tooltip>
      <Tooltip text="右" placement="right">
        <Button>右</Button>
      </Tooltip>
    </Stack>
  )
}
