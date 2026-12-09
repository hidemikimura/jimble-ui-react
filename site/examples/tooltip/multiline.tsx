// title: 折り返しと改行（multiline）
import { Button, Stack, Tooltip } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={3} wrap>
      <Tooltip
        multiline
        text={'1 ページに表示する件数を変更します。\n50 件を超えると、表示に時間がかかることがあります。'}
      >
        <Button>表示件数</Button>
      </Tooltip>
      <Tooltip text="改行なし（既定）は 1 行のまま表示します">
        <Button>1 行</Button>
      </Tooltip>
    </Stack>
  )
}
