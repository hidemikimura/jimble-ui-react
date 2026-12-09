// title: 種別
import { Button, Stack, toast } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={2} wrap>
      <Button onClick={() => toast('お知らせです')}>info</Button>
      <Button onClick={() => toast.success('保存しました')}>success</Button>
      <Button onClick={() => toast.warning('ディスク容量が残りわずかです')}>warning</Button>
      <Button onClick={() => toast.danger('保存できませんでした')}>danger</Button>
    </Stack>
  )
}
