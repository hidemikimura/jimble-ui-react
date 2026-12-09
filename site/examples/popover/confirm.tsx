// title: その場で確認する（data-popover-close で閉じる）
import { Button, Popover, Stack, toast } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Popover
      heading="この下書きを削除しますか？"
      placement="bottom-end"
      trigger={<Button variant="danger">削除</Button>}
    >
      <Stack gap={4}>
        <p style={{ margin: 0 }}>削除した下書きは、元に戻せません。</p>
        <Stack direction="horizontal" gap={2} justify="end">
          {/* 開いたときは、安全な側のボタンにフォーカスする */}
          <Button data-popover-close data-autofocus>
            キャンセル
          </Button>
          <Button
            variant="danger"
            data-popover-close
            onClick={() => toast.success('下書きを削除しました')}
          >
            削除する
          </Button>
        </Stack>
      </Stack>
    </Popover>
  )
}
