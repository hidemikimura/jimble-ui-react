// title: リンクとして使う（href）
import { Button, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={2} wrap>
      <Button href="https://github.com/hidemikimura/jimble-ui-react" target="_blank" rel="noopener">
        GitHub を開く
      </Button>
      <Button href="#" variant="ghost">
        ページ内リンク
      </Button>
    </Stack>
  )
}
