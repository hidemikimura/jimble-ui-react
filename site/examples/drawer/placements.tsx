// title: 出る位置（placement）
import { useState } from 'react'
import { Button, Drawer, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [opened, setOpened] = useState<'top' | 'bottom' | null>(null)
  const openChange = (which: 'top' | 'bottom') => (open: boolean) => setOpened(open ? which : null)
  return (
    <>
      <Stack direction="horizontal" gap={2} wrap>
        <Button onClick={() => setOpened('top')}>上から</Button>
        <Button onClick={() => setOpened('bottom')}>下から（ボトムシート）</Button>
      </Stack>

      <Drawer
        open={opened === 'top'}
        onOpenChange={openChange('top')}
        title="お知らせ"
        placement="top"
        footer={<Button data-dialog-close>閉じる</Button>}
      >
        メンテナンスのため、今夜 0:00〜2:00 は一部の機能をご利用いただけません。
      </Drawer>

      <Drawer open={opened === 'bottom'} onOpenChange={openChange('bottom')} title="共有" placement="bottom">
        <Stack direction="horizontal" gap={2} wrap>
          <Button data-dialog-close>リンクをコピー</Button>
          <Button data-dialog-close>メールで送る</Button>
        </Stack>
      </Drawer>
    </>
  )
}
