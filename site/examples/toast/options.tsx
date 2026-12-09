// title: 見出し・操作・表示時間
import { Button, Stack, toast } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={2} wrap>
      <Button
        onClick={() =>
          toast({
            title: '削除しました',
            message: '注文 #1024',
            variant: 'success',
            action: { label: '元に戻す', onClick: () => toast('元に戻しました') },
          })
        }
      >
        元に戻せる通知
      </Button>
      <Button onClick={() => toast({ message: '2 秒で消えます', duration: 2000 })}>2 秒で消える</Button>
      <Button onClick={() => toast({ message: '自分で閉じるまで残ります', duration: 0 })}>消えない通知</Button>
    </Stack>
  )
}
