// title: アイコン（prefix / suffix / iconOnly）
import { Button, Icon, Stack } from '@hidemikimura/jimble-ui-react'
import { arrowTopRightOnSquare, plus } from '@hidemikimura/jimble-ui-react/icons'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={2} wrap>
      <Button variant="primary" prefix={<Icon icon={plus} />}>
        追加
      </Button>
      <Button suffix={<Icon icon={arrowTopRightOnSquare} />}>開く</Button>
      <Button iconOnly aria-label="追加" prefix={<Icon icon={plus} />} />
    </Stack>
  )
}
