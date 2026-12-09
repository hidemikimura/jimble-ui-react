// title: 基本（Esc・背景クリック・閉じるボタンで閉じる）
import { useState } from 'react'
import { Button, Dialog } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        ダイアログを開く
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="設定を保存しますか？"
        footer={
          <>
            {/* data-dialog-close を付けた要素を押すと閉じる（onOpenChange に false が届く） */}
            <Button data-dialog-close>キャンセル</Button>
            <Button variant="primary" data-dialog-close>
              保存
            </Button>
          </>
        }
      >
        変更内容は、同じワークスペースのメンバーにも反映されます。
      </Dialog>
    </>
  )
}
